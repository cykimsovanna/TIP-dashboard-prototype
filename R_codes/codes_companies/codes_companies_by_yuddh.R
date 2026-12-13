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
companies_area2_batch02 <- read_csv(
  "C:/Users/chakr/Downloads/companies_area2_batch02.csv",
  col_types = cols(.default = col_character())
)

## Checking column consistency
stopifnot(
  identical(
    names(companies_area2),
    names(companies_area2_batch02)
  )
)

## Combining both datasets
companies_area2 <- bind_rows(
  companies_area2,
  companies_area2_batch02
)

## Checking integrity
dim(companies_area2)
anyDuplicated(companies_area2$id)
table(companies_area2$verified)
View(companies_area2)

## Ensuring no duplicate IDs
stopifnot(anyDuplicated(companies_area2$id) == 0)

## Exporting updated Area 2 dataset
write_csv(
  companies_area2,
  "data/data_companies/companies_area2.csv",
  na = ""
)