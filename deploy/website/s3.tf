resource "aws_s3_bucket" "site" {
  bucket = local.domain

  tags = local.tags

  # Deploys run `terraform apply -auto-approve`, so a bad change must not be
  # able to take the bucket with it.
  lifecycle {
    prevent_destroy = true

    # Run even when the object resource has zero instances.
    precondition {
      condition = (
        contains(local.build_files, "index.html") &&
        contains(local.build_files, "404.html") &&
        contains(local.build_files, "_app/version.json") &&
        length(fileset(local.build_dir, "_app/immutable/**/*.js")) > 0
      )
      error_message = "Missing or incomplete site build. Run npm run build before planning."
    }
  }
}

resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ── Bucket policy — allow the main CloudFront distribution via OAC ────────────
# The www distribution answers every request from its redirect function and
# never reads from S3, so it is deliberately not granted access.

resource "aws_s3_bucket_policy" "site" {
  bucket = aws_s3_bucket.site.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "AllowCloudFrontOAC"
        Effect    = "Allow"
        Principal = { Service = "cloudfront.amazonaws.com" }
        Action    = "s3:GetObject"
        Resource  = "${aws_s3_bucket.site.arn}/*"
        Condition = {
          StringEquals = {
            "AWS:SourceArn" = aws_cloudfront_distribution.main.arn
          }
        }
      },
      {
        Sid       = "DenyInsecureTransport"
        Effect    = "Deny"
        Principal = "*"
        Action    = "s3:*"
        Resource = [
          aws_s3_bucket.site.arn,
          "${aws_s3_bucket.site.arn}/*",
        ]
        Condition = {
          Bool = { "aws:SecureTransport" = "false" }
        }
      },
    ]
  })
}
