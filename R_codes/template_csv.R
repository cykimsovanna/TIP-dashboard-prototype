# Companies
## Checking for all the variable names in companies.csv
template_companies <- read.csv(
  "data/companies.csv",
  nrows = 0,
  colClasses = "character",
  check.names = FALSE
)

template_companies <- template_companies[0, ]

names(template_companies)
dim(template_companies)

## Additional variables
companies_addon_var <- c(
  "domain",
  "name_legal",
  "name_zh",
  "status",
  "county",
  "zip",
  "service_specific",
  "service_chinese"
)

for (var in companies_addon_var) {
  template_companies[[var]] <- character(0)
}

names(template_companies)
dim(template_companies)

## Exporting the template for each research domain
for (i in 1:9) {
  write.csv(
    template_companies,
    paste0("data/data_companies/companies_area", i, ".csv"),
    row.names = FALSE,
    fileEncoding = "UTF-8"
  )
}

## Note for what each area represents
### Area 1: Government investment promotion and investment
### Area 2: Legal, accounting and tax
### Area 3: Industrial real estate and park development
### Area 4: Engineering design and plant construction
### Area 5: Infrastructure and environmental compliance
### Area 6: Talent and manufacturing technology
### Area 7: Logistics, customs and financial services
### Area 8: Texas government agencies
### Area 9: Taiwan government and trade agencies

## Note for what is going on here:
### - All 9 datasets contain the same 27 variables
### - Each dataset is populated independently by each team member
### - The datasets will later be combined into one (companies.csv)