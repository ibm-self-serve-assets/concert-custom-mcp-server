# Example Files

This directory contains example files for testing the Concert MCP Server tools.

## Files

### Application SBOM
- **application-sbom-example.json**: Example CycloneDX SBOM for an application
  - Format: JSON (CycloneDX 1.4)
  - Use with: `upload_application_sbom` tool

### Vulnerability Scans

#### Image Scan
- **image-scan-example.json**: Example Grype scan output for a container image
  - Format: JSON (Grype format)
  - Scanner: Grype
  - Use with: `upload_image_scan` tool

#### Code Scan
- **code-scan-example.json**: Example Grype scan output for source code
  - Format: JSON (Grype format)
  - Scanner: Grype
  - Use with: `upload_code_scan` tool

#### VM Scan
- **vm-scan-example.csv**: Example vulnerability scan for a virtual machine
  - Format: CSV
  - Contains: CVE ID, Severity, Package, Version, Fixed Version, Description
  - Use with: `upload_vm_scan` tool

#### DAST Scan
- **dast-scan-example.csv**: Example Dynamic Application Security Testing scan
  - Format: CSV
  - Contains: Vulnerability ID, Severity, URL, Method, Parameter, Description, Remediation
  - Use with: `upload_dast_scan` tool

#### SAST Scan
- **sast-scan-example.csv**: Example Static Application Security Testing scan
  - Format: CSV
  - Contains: Vulnerability ID, Severity, File Path, Line Number, Rule ID, Category, Description, Remediation
  - Use with: `upload_sast_scan` tool

## Usage Examples

### Using with Claude Desktop

Once the MCP server is configured in Claude Desktop, you can use these examples:

```
Upload the application SBOM from examples/application-sbom-example.json
```

```
Upload the image scan from examples/image-scan-example.json using grype scanner
```

```
Upload the code scan from examples/code-scan-example.json using grype scanner
```

```
Upload the VM scan from examples/vm-scan-example.csv using qualys scanner
```

```
Upload the DAST scan from examples/dast-scan-example.csv for prod environment with access point "web-app" at https://app.example.com
```

```
Upload the SAST scan from examples/sast-scan-example.csv for prod environment from repo "my-app" at https://github.com/org/my-app
```

## Notes

- These are example files for testing purposes only
- Replace with your actual scan results when using in production
- Ensure file paths are absolute or relative to your working directory
- The JSON files follow standard formats (CycloneDX for SBOM, Grype for scans)
- CSV files use comma-separated values with headers