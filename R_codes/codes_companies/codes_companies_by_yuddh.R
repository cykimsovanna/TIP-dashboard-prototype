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
companies_area2 <- companies_area2 %>%
  rows_update(
    tibble(
      id = "bakerbotts",
      email = NA_character_,
      notes = "No general email address found. Online contact form available."
    ),
    by = "id"
  )

companies_area2 %>%
  filter(id == "bakerbotts") %>%
  View()