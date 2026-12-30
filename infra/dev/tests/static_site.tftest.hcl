mock_provider "azapi" {
  override_during = plan
}

variables {
  tenant_id       = "00000000-0000-0000-0000-000000000001"
  subscription_id = "00000000-0000-0000-0000-000000000002"
  owner_tag       = "platform"
}

override_data {
  target = data.azapi_resource.rg
  values = {
    id = "/subscriptions/00000000-0000-0000-0000-000000000002/resourceGroups/rg-pucca-avatar-studio-dev-aue"
  }
}

run "creates_free_static_site_in_eastasia_with_seven_tags" {
  command = plan

  assert {
    condition = (
      azapi_resource.static_site.type == "Microsoft.Web/staticSites@2024-04-01" &&
      azapi_resource.static_site.location == "eastasia" &&
      azapi_resource.static_site.body.sku.name == "Free" &&
      azapi_resource.static_site.body.sku.tier == "Free" &&
      azapi_resource.static_site.body.properties.stagingEnvironmentPolicy == "Disabled" &&
      azapi_resource.static_site.body.properties.provider == "GitHub"
    )
    error_message = "Static site must use the Free SKU in eastasia with no staging previews or direct repo token."
  }

  assert {
    condition = (
      toset(keys(azapi_resource.static_site.tags)) == toset([
        "owner",
        "environment",
        "cost-centre",
        "data-classification",
        "org",
        "repo",
        "managed-by",
      ]) &&
      azapi_resource.static_site.tags.environment == "dev" &&
      azapi_resource.static_site.tags["data-classification"] == "public"
    )
    error_message = "All 7 ADR-0006 tags must be set on the static site."
  }
}

run "reject_unapproved_location" {
  command = plan

  variables {
    location = "westus2"
  }

  expect_failures = [var.location]
}

run "reject_invalid_tenant_id" {
  command = plan

  variables {
    tenant_id = "not-a-uuid"
  }

  expect_failures = [var.tenant_id]
}

run "reject_invalid_subscription_id" {
  command = plan

  variables {
    subscription_id = "not-a-uuid"
  }

  expect_failures = [var.subscription_id]
}
