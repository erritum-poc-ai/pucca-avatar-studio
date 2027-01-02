terraform {
  required_version = ">= 1.12, < 2.0"

  required_providers {
    azapi = {
      source  = "Azure/azapi"
      version = "2.14.0"
    }
  }
}

variable "tenant_id" {
  description = "Entra tenant UUID. Set only in HCP Terraform."
  type        = string
  sensitive   = true
  nullable    = false

  validation {
    condition     = can(regex("^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$", var.tenant_id))
    error_message = "tenant_id must be a UUID."
  }
}

variable "subscription_id" {
  description = "Target Azure subscription UUID for development. Set only in HCP Terraform."
  type        = string
  sensitive   = true
  nullable    = false

  validation {
    condition     = can(regex("^[0-9a-fA-F]{8}(-[0-9a-fA-F]{4}){3}-[0-9a-fA-F]{12}$", var.subscription_id))
    error_message = "subscription_id must be a UUID."
  }
}

variable "resource_group_name" {
  description = "Pre-created resource group in australiaeast."
  type        = string
  default     = "rg-pucca-avatar-studio-dev-aue"
}

variable "site_name" {
  description = "Azure Static Web App resource name."
  type        = string
  default     = "stapp-pucca-avatar-studio-dev"
}

variable "location" {
  description = "Azure Static Web Apps control-plane region (australiaeast and global are not supported)."
  type        = string
  default     = "eastasia"

  validation {
    condition     = var.location == "eastasia"
    error_message = "location must remain eastasia to match the narrow lz-audit-location policy exception."
  }
}

variable "owner_tag" {
  description = "Value for the required owner tag. Set in HCP Terraform."
  type        = string
  default     = "platform"
}

provider "azapi" {
  tenant_id                  = var.tenant_id
  subscription_id            = var.subscription_id
  use_cli                    = false
  skip_provider_registration = true
}

locals {
  tags = {
    owner                 = var.owner_tag
    environment           = "dev"
    "cost-centre"         = "cc-pucca-avatar-studio"
    "data-classification" = "public"
    org                   = "erritum-poc-ai"
    repo                  = "pucca-avatar-studio"
    "managed-by"          = "terraform"
  }
}

data "azapi_resource" "rg" {
  type      = "Microsoft.Resources/resourceGroups@2024-07-01"
  parent_id = "/subscriptions/${nonsensitive(var.subscription_id)}"
  name      = var.resource_group_name
}

resource "azapi_resource" "static_site" {
  type      = "Microsoft.Web/staticSites@2024-04-01"
  name      = var.site_name
  parent_id = data.azapi_resource.rg.id
  location  = var.location
  tags      = local.tags

  body = {
    sku = {
      name = "Free"
      tier = "Free"
    }
    properties = {
      allowConfigFileUpdates   = true
      stagingEnvironmentPolicy = "Disabled"
      publicNetworkAccess      = "Enabled"
      enterpriseGradeCdnStatus = "Disabled"
      # Azure records the deployment client here after the first release.
      provider = "GitHub"
    }
  }

  response_export_values = ["properties.defaultHostname"]

  lifecycle {
    prevent_destroy = true

    precondition {
      condition     = alltrue([for k in keys(local.tags) : !can(regex("^(azure|microsoft|windows)", lower(k)))])
      error_message = "Tag names must not start with reserved prefixes (azure, microsoft, windows)."
    }
  }
}

output "default_hostname" {
  description = "Public HTTPS hostname assigned by Azure Static Web Apps."
  value       = azapi_resource.static_site.output.properties.defaultHostname
}

output "static_site_name" {
  description = "Static Web App resource name."
  value       = azapi_resource.static_site.name
}
