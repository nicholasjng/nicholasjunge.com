# ── GitHub OIDC identity provider ─────────────────────────────────────────────
# Allows GitHub Actions to obtain short-lived AWS credentials via OIDC federation.
# The thumbprint is still required by the API but AWS validates GitHub's certs via
# root CA for well-known providers — the value below is not used for verification.

resource "aws_iam_openid_connect_provider" "github" {
  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = ["6938fd4d98bab03faadb97b34396831e3780aea1"]
  tags            = local.tags
}

# ── GitHub Actions IAM role ───────────────────────────────────────────────────
# Assumed by GitHub Actions via OIDC. It manages website state and
# assumes the deploy role through providers.tf.

data "aws_iam_policy_document" "github_actions_assume" {
  statement {
    sid     = "AllowGitHubOIDC"
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    # Scoped to pushes to master in the website repo only.
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:nicholasjng/nicholasjunge.com:ref:refs/heads/master"]
    }
  }
}

resource "aws_iam_role" "github_actions" {
  name               = "nicholasjunge-github-actions"
  description        = "Assumed by GitHub Actions via OIDC to trigger deployments"
  assume_role_policy = data.aws_iam_policy_document.github_actions_assume.json
  tags               = local.tags
}

resource "aws_iam_role_policy" "github_actions_assume_deploy" {
  name = "assume-deploy-role"
  role = aws_iam_role.github_actions.name

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "AssumeDeployRole"
        Effect   = "Allow"
        Action   = "sts:AssumeRole"
        Resource = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${local.role_name}"
      },
      {
        Sid      = "TerraformStateList"
        Effect   = "Allow"
        Action   = "s3:ListBucket"
        Resource = "arn:aws:s3:::${local.state_bucket_name}"
      },
      # Only the website stack's state and lock file. This stack's own state
      # shares the bucket, and CI must not be able to read or rewrite it.
      {
        Sid    = "TerraformStateObjects"
        Effect = "Allow"
        Action = [
          "s3:GetObject",
          "s3:PutObject",
        ]
        Resource = [
          "arn:aws:s3:::${local.state_bucket_name}/website/terraform.tfstate",
          "arn:aws:s3:::${local.state_bucket_name}/website/terraform.tfstate.tflock",
        ]
      },
      {
        Sid      = "ReleaseWebsiteLock"
        Effect   = "Allow"
        Action   = "s3:DeleteObject"
        Resource = "arn:aws:s3:::${local.state_bucket_name}/website/terraform.tfstate.tflock"
      },
    ]
  })
}

# ── Deploy IAM role ───────────────────────────────────────────────────────────
# Trusted principals: the github-actions role for CI, plus humans from
# var.trusted_principal_arns (use account root for IAM Identity Center SSO,
# which issues dynamic role ARNs).

data "aws_iam_policy_document" "deploy_assume" {
  statement {
    sid     = "AllowGitHubActions"
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "AWS"
      identifiers = [aws_iam_role.github_actions.arn]
    }
  }

  statement {
    sid     = "AllowHumans"
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "AWS"
      identifiers = var.trusted_principal_arns
    }

    # Trusting the account root alone admits every identity in the account
    # that holds sts:AssumeRole. The patterns narrow that down again.
    dynamic "condition" {
      for_each = length(var.trusted_principal_arn_patterns) > 0 ? [1] : []

      content {
        test     = "ArnLike"
        variable = "aws:PrincipalArn"
        values   = var.trusted_principal_arn_patterns
      }
    }
  }
}

resource "aws_iam_role" "deploy" {
  name               = local.role_name
  description        = "Least-privilege deployment role for ${local.domain} (managed by Terraform)"
  assume_role_policy = data.aws_iam_policy_document.deploy_assume.json
  tags               = local.tags
}

data "aws_iam_policy_document" "deploy_permissions" {
  # ── Route 53 ──────────────────────────────────────────────────────────────
  # List/describe is needed globally to look up the zone by name.
  statement {
    sid    = "Route53List"
    effect = "Allow"
    actions = [
      "route53:ListHostedZones",
      "route53:ListHostedZonesByName",
      "route53:GetChange",
    ]
    resources = ["*"]
  }

  statement {
    sid    = "Route53Zone"
    effect = "Allow"
    actions = [
      "route53:GetHostedZone",
      "route53:ListResourceRecordSets",
      "route53:ListTagsForResource",
    ]
    resources = ["arn:aws:route53:::hostedzone/${data.aws_route53_zone.main.zone_id}"]
  }

  # Separate website aliases from the ACM challenge CNAMEs.
  statement {
    sid       = "Route53Records"
    effect    = "Allow"
    actions   = ["route53:ChangeResourceRecordSets"]
    resources = ["arn:aws:route53:::hostedzone/${data.aws_route53_zone.main.zone_id}"]

    condition {
      test     = "ForAllValues:StringEquals"
      variable = "route53:ChangeResourceRecordSetsNormalizedRecordNames"
      values   = [local.domain, "www.${local.domain}"]
    }

    condition {
      test     = "ForAllValues:StringEquals"
      variable = "route53:ChangeResourceRecordSetsRecordTypes"
      values   = ["A", "AAAA", "CAA"]
    }
  }

  statement {
    sid       = "CertificateValidation"
    effect    = "Allow"
    actions   = ["route53:ChangeResourceRecordSets"]
    resources = ["arn:aws:route53:::hostedzone/${data.aws_route53_zone.main.zone_id}"]

    condition {
      test     = "ForAllValues:StringLike"
      variable = "route53:ChangeResourceRecordSetsNormalizedRecordNames"
      values   = ["_????????????????????????????????.${local.domain}", "_????????????????????????????????.www.${local.domain}"]
    }

    condition {
      test     = "ForAllValues:StringEquals"
      variable = "route53:ChangeResourceRecordSetsRecordTypes"
      values   = ["CNAME"]
    }
  }

  # ── ACM ───────────────────────────────────────────────────────────────────
  statement {
    sid       = "RequestSiteCertificate"
    actions   = ["acm:RequestCertificate"]
    resources = ["*"]
    condition {
      test     = "ForAllValues:StringEquals"
      variable = "acm:DomainNames"
      values   = [local.domain, "www.${local.domain}"]
    }
    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/Site"
      values   = [local.domain]
    }
  }

  statement {
    sid       = "ManageSiteCertificate"
    actions   = ["acm:DescribeCertificate", "acm:DeleteCertificate", "acm:ListTagsForCertificate", "acm:AddTagsToCertificate"]
    resources = ["arn:aws:acm:us-east-1:${data.aws_caller_identity.current.account_id}:certificate/*"]
    condition {
      test     = "StringEquals"
      variable = "aws:ResourceTag/Site"
      values   = [local.domain]
    }
  }

  # ── S3 — website bucket (bucket-level) ────────────────────────────────────
  statement {
    sid    = "S3Bucket"
    effect = "Allow"
    actions = [
      "s3:CreateBucket",
      "s3:DeleteBucket",
      "s3:ListBucket",
      "s3:GetBucketAcl",
      "s3:GetBucketLocation",
      "s3:GetBucketPolicy",
      "s3:PutBucketPolicy",
      "s3:DeleteBucketPolicy",
      "s3:GetBucketPublicAccessBlock",
      "s3:PutBucketPublicAccessBlock",
      "s3:GetBucketTagging",
      "s3:PutBucketTagging",
      "s3:GetBucketVersioning",
      "s3:GetBucketCORS",
      "s3:GetBucketWebsite",
      "s3:GetBucketLogging",
      "s3:GetBucketObjectLockConfiguration",
      "s3:GetBucketRequestPayment",
      "s3:GetReplicationConfiguration",
      "s3:GetLifecycleConfiguration",
      "s3:GetAccelerateConfiguration",
      "s3:GetEncryptionConfiguration",
      "s3:GetBucketOwnershipControls",
      "s3:GetBucketIntelligentTieringConfiguration",
      "s3:GetBucketNotification",
    ]
    resources = ["arn:aws:s3:::${local.domain}"]
  }

  # ── S3 — website bucket (object-level) ────────────────────────────────────
  statement {
    sid    = "S3Objects"
    effect = "Allow"
    actions = [
      "s3:GetObject",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:GetObjectTagging",
      "s3:PutObjectTagging",
    ]
    resources = ["arn:aws:s3:::${local.domain}/*"]
  }

  # No access to the Terraform state bucket: the S3 backend runs with the
  # caller's own credentials (the github-actions role in CI), not this role.

  # ── CloudFront ─────────────────────────────────────────────────────────────
  statement {
    sid       = "CreateSiteDistribution"
    actions   = ["cloudfront:CreateDistribution"]
    resources = ["*"]
    condition {
      test     = "StringEquals"
      variable = "aws:RequestTag/Site"
      values   = [local.domain, "www.${local.domain}"]
    }
  }

  statement {
    sid = "SiteDistributions"
    actions = [
      "cloudfront:GetDistribution",
      "cloudfront:GetDistributionConfig",
      "cloudfront:UpdateDistribution",
      "cloudfront:DeleteDistribution",
      "cloudfront:CreateInvalidation",
      "cloudfront:ListTagsForResource",
      "cloudfront:TagResource",
      "cloudfront:UntagResource",
    ]
    resources = ["arn:aws:cloudfront::${data.aws_caller_identity.current.account_id}:distribution/*"]
    condition {
      test     = "StringEquals"
      variable = "aws:ResourceTag/Site"
      values   = [local.domain, "www.${local.domain}"]
    }
  }

  statement {
    sid    = "CloudFrontOac"
    effect = "Allow"
    actions = [
      "cloudfront:CreateOriginAccessControl",
      "cloudfront:GetOriginAccessControl",
      "cloudfront:GetOriginAccessControlConfig",
      "cloudfront:UpdateOriginAccessControl",
      "cloudfront:DeleteOriginAccessControl",
      "cloudfront:ListOriginAccessControls",
    ]
    resources = ["*"]
  }

  # CreateFunction has no resource ARN. Only the two named functions
  # below may subsequently be published, changed or deleted.
  statement {
    sid       = "CreateCloudFrontFunction"
    actions   = ["cloudfront:CreateFunction"]
    resources = ["*"]
  }

  statement {
    sid    = "CloudFrontFunctions"
    effect = "Allow"
    actions = [
      "cloudfront:UpdateFunction",
      "cloudfront:DeleteFunction",
      "cloudfront:GetFunction",
      "cloudfront:PublishFunction",
      "cloudfront:DescribeFunction",
      "cloudfront:ListTagsForResource",
    ]
    resources = [
      "arn:aws:cloudfront::${data.aws_caller_identity.current.account_id}:function/html-rewrite",
      "arn:aws:cloudfront::${data.aws_caller_identity.current.account_id}:function/www-redirect",
    ]
  }

  statement {
    sid    = "CloudFrontResponseHeadersPolicies"
    effect = "Allow"
    actions = [
      "cloudfront:CreateResponseHeadersPolicy",
      "cloudfront:GetResponseHeadersPolicy",
      "cloudfront:GetResponseHeadersPolicyConfig",
      "cloudfront:UpdateResponseHeadersPolicy",
      "cloudfront:DeleteResponseHeadersPolicy",
      "cloudfront:ListResponseHeadersPolicies",
    ]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "deploy" {
  name   = "nicholasjunge-deploy-policy"
  role   = aws_iam_role.deploy.name
  policy = data.aws_iam_policy_document.deploy_permissions.json
}
