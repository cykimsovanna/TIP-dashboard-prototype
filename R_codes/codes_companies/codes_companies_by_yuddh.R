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

## Compiling
library(tidyverse)

companies_compiled <- bind_rows(
  read_csv("data/data_companies/companies_area1.csv",
           col_types = cols(.default = col_character())),
  read_csv("data/data_companies/companies_area2.csv",
           col_types = cols(.default = col_character())),
  read_csv("data/data_companies/companies_area3.csv",
           col_types = cols(.default = col_character())),
  read_csv("data/data_companies/companies_area5.csv",
           col_types = cols(.default = col_character())),
  read_csv("data/data_companies/companies_area7.csv",
           col_types = cols(.default = col_character()))
)
dim(companies_compiled)

# Check observation counts by domain
companies_compiled %>%
  count(domain)

# Check verification status
companies_compiled %>%
  count(domain, verified)

# Check duplicate IDs
companies_compiled %>%
  count(id) %>%
  filter(n > 1)

# Inspect categorical values
unique(companies_compiled$status)
unique(companies_compiled$geo_precision)
unique(companies_compiled$service_chinese)
unique(companies_compiled$verified)

companies_compiled <- companies_compiled %>%
  mutate(
    status = str_to_lower(str_trim(status)),
    verified = str_to_lower(str_trim(verified)),
    service_chinese = str_to_lower(str_trim(service_chinese)),
    
    service_chinese = case_when(
      service_chinese == "unknown" ~ "Need inquiry",
      service_chinese == "need inquiry" ~ "Need inquiry",
      TRUE ~ service_chinese
    ),
    
    lat = round(as.numeric(lat), 6),
    lon = round(as.numeric(lon), 6)
  )


# Validate dimensions and unique IDs
stopifnot(
  nrow(companies_compiled) == 69,
  ncol(companies_compiled) == 27,
  !anyNA(companies_compiled$id),
  anyDuplicated(companies_compiled$id) == 0
)

# Check verified records for missing evidence
companies_compiled %>%
  filter(
    verified == "yes",
    is.na(source_url) | source_url == "" |
      is.na(last_checked) | last_checked == ""
  )

# Identify remaining unverified organizations
companies_compiled %>%
  filter(verified != "yes") %>%
  select(id, name, domain, status, notes)

# Final verification summary
companies_compiled %>%
  count(domain, verified)

write_csv(
  companies_compiled,
  "data/data_companies/companies_compiled.csv",
  na = ""
)

unique(companies_compiled$service_chinese)
dim(companies_compiled)
names(companies_compiled)


## Adding Areas 8 and 9
companies_compiled <- bind_rows(
  companies_compiled %>%
    mutate(across(everything(), as.character)),
  
  read_csv("data/data_companies/companies_area8.csv",
           col_types = cols(.default = col_character())),
  
  read_csv("data/data_companies/companies_area9.csv",
           col_types = cols(.default = col_character()))
)

dim(companies_compiled)

companies_compiled <- companies_compiled %>%
  mutate(
    status = str_to_lower(str_trim(status)),
    verified = str_to_lower(str_trim(verified)),
    service_chinese = str_to_lower(str_trim(service_chinese)),
    
    service_chinese = case_when(
      service_chinese %in% c("unknown", "need inquiry") ~ "Need inquiry",
      TRUE ~ service_chinese
    ),
    
    lat = round(as.numeric(lat), 6),
    lon = round(as.numeric(lon), 6)
  )

# Check duplicates
companies_compiled %>%
  count(id) %>%
  filter(n > 1)

# Check verification status
companies_compiled %>%
  count(domain, verified)

# Check dimensions
dim(companies_compiled)

# Validate
stopifnot(
  nrow(companies_compiled) == 88,
  ncol(companies_compiled) == 27,
  !anyNA(companies_compiled$id),
  anyDuplicated(companies_compiled$id) == 0
)

write_csv(
  companies_compiled,
  "data/data_companies/companies_compiled.csv",
  na = ""
)

View(companies_compiled)


## Fixing Areas 8 and 9
companies_compiled <- companies_compiled %>%
  mutate(
    category = case_when(
      domain == "8" ~ "texas_agencies",
      domain == "9" ~ "taiwan_agencies",
      TRUE ~ category
    )
  )

companies_compiled %>%
  count(domain, category)

write_csv(
  companies_compiled,
  "data/data_companies/companies_compiled.csv",
  na = ""
)