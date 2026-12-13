library(tidyverse)

# Area 2: Legal, accounting and tax
## Retrieving original dataset
companies_original <- read_csv(
  "data/companies.csv",
  col_types = cols(.default = col_character())
)

companies_area2 <- read_csv(
  "data/data_companies/companies_area2.csv",
  col_types = cols(.default = col_character())
)

companies_area2_seed <- companies_original %>%
  filter(category == "legal")

View(companies_area2_seed)
dim(companies_area2_seed)
dim(companies_area2)

## Populating Area 2 with existing records
companies_area2 <- bind_rows(
  companies_area2,
  companies_area2_seed
) %>%
  mutate(domain = "2")

dim(companies_area2)
View(companies_area2)

## Adding and verifying
library(tidyverse)

# ==============================================================================
# Area 5: Batch 01

## Retrieving existing Area 5 dataset
companies_area5 <- read_csv(
  "data/data_companies/companies_area5.csv",
  col_types = cols(.default = col_character())
)

## Retrieving verified Batch 01
companies_area5_batch01 <- read_csv(
  "C:/Users/chakr/Downloads/companies_area5_batch01.csv",
  col_types = cols(.default = col_character())
)

## Checking column consistency
stopifnot(
  identical(
    names(companies_area5),
    names(companies_area5_batch01)
  )
)

## Updating existing records and inserting new records
companies_area5 <- rows_upsert(
  companies_area5,
  companies_area5_batch01,
  by = "id"
)

## Checking integrity
dim(companies_area5)
anyDuplicated(companies_area5$id)
table(companies_area5$verified)
View(companies_area5)

dim(read_csv(
  "data/data_companies/companies_area5.csv",
  col_types = cols(.default = col_character())
))