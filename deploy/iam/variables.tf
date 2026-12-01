variable "trusted_principal_arns" {
  type        = list(string)
  description = "IAM principal ARNs allowed to assume the deploy role (in addition to the GitHub Actions role). Use the account root ARN for IAM Identity Center SSO, which issues dynamic role ARNs."
}

variable "trusted_principal_arn_patterns" {
  type        = list(string)
  default     = []
  description = "ARN patterns that a human caller must match (aws:PrincipalArn, ArnLike) to assume the deploy role. Narrows a broad entry in trusted_principal_arns, such as the account root. Leave empty for no extra restriction."
}
