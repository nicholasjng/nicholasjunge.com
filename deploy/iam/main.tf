terraform {
  required_version = ">= 1.10.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.72"
    }
  }

  # The state lives in the bucket that this stack itself creates. To bootstrap
  # a fresh account, comment this block out, apply once with local state, put
  # the block back and run `terraform init -migrate-state`.
  backend "s3" {
    bucket       = "nicholasjunge-terraform-state"
    key          = "iam/terraform.tfstate"
    region       = "us-east-1"
    use_lockfile = true
  }
}

provider "aws" {
  region = "us-east-1"
}

locals {
  domain            = "nicholasjunge.com"
  role_name         = "nicholasjunge-deploy"
  state_bucket_name = "nicholasjunge-terraform-state"
  tags = {
    Site      = "nicholasjunge.com"
    ManagedBy = "terraform"
  }
}

data "aws_caller_identity" "current" {}

data "aws_route53_zone" "main" {
  name         = local.domain
  private_zone = false
}
