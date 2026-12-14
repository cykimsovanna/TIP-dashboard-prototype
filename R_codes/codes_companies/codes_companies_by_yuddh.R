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


## Verifying Areas 4 and 6
library(tidyverse)

companies_area4 <- read_csv(
  "data/data_companies/companies_area4.csv",
  col_types = cols(.default = col_character())
)

companies_area6 <- read_csv(
  "data/data_companies/companies_area6.csv",
  col_types = cols(.default = col_character())
)

dim(companies_area4)
dim(companies_area6)

companies_area4 <- companies_area4 %>%
  mutate(
    phone = case_when(
      id == "chiyoda" ~ "713-965-9005",
      TRUE ~ phone
    )
  )

companies_area6 <- companies_area6 %>%
  mutate(
    phone = case_when(
      id == "houstonindustrialtradesmen" ~ "832-582-7691",
      id == "ayokasystems" ~ "817-210-4042",
      TRUE ~ phone
    )
  )

companies_area6 <- companies_area6 %>%
  mutate(
    email = case_when(
      id == "elementstaffing" ~ "info@element-staffing.com",
      id == "talentwell" ~ "recruitment@talentwellcorp.com",
      id == "nexussemiconductor" ~ "info@nexussemiconductor.com",
      id == "game7staffing" ~ "info@game7staffing.com",
      TRUE ~ email
    )
  )

companies_area4 <- companies_area4 %>%
  mutate(
    phone = if_else(id == "ehra", "713-784-4500", phone)
  )


companies_area4 <- companies_area4 %>%
  mutate(
    address = if_else(
      id == "dpr",
      "3200 Southwest Freeway, Suite 1550",
      address
    ),
    county = if_else(id == "dpr", "Harris", county),
    zip = if_else(id == "dpr", "77027", zip),
    source_url = if_else(
      id == "dpr",
      paste(
        "https://www.dpr.com/company/locations/houston-texas",
        "https://www.tdlr.texas.gov/TABS/Search/Print/TABS2022014838",
        sep = "; "
      ),
      source_url
    )
  )

companies_area4 %>%
  filter(id == "dpr") %>%
  select(name, address, city, county, zip) %>%
  print(width = Inf)

companies_area4 <- companies_area4 %>%
  mutate(
    source_url = case_when(
      id == "bechtel" ~ "https://www.bechtel.com/contact/",
      id == "sbec" ~ "https://www.sbec.com/About/Contact/",
      id == "turnaroundepc" ~ "https://www.ta-epc.com/",
      id == "lonestarengineering" ~ "https://lonestarepc.com/contact.html",
      id == "triteniag" ~ "https://www.triteniag.com/",
      id == "mepgreen" ~ "https://www.mepgreendesigns.com/contact-us",
      TRUE ~ source_url
    )
  )

companies_area4 %>%
  filter(id %in% c(
    "bechtel", "sbec", "turnaroundepc",
    "lonestarengineering", "triteniag", "mepgreen"
  )) %>%
  select(id, source_url) %>%
  print(width = Inf)

companies_area4 <- companies_area4 %>%
  mutate(
    source_url = if_else(
      id == "dpr",
      paste0(source_url, "; https://www.osha.gov/ords/imis/establishment.inspection_detail?id=1796068.015"),
      source_url
    ),
    notes = if_else(
      id == "dpr",
      paste0(notes, " Mailing address documented by OSHA on January 3, 2025; current physical office location unconfirmed."),
      notes
    )
  )

companies_area4 <- companies_area4 %>%
  mutate(service_chinese = "Need inquiry")

companies_area6 <- companies_area6 %>%
  mutate(service_chinese = "Need inquiry")

table(companies_area4$service_chinese)
table(companies_area6$service_chinese)

companies_area4 <- companies_area4 %>%
  mutate(
    lat = if_else(
      id %in% c("samsungena", "chiyoda"),
      "29.7454308", lat
    ),
    lon = if_else(
      id %in% c("samsungena", "chiyoda"),
      "-95.5588416", lon
    ),
    geo_precision = if_else(
      id %in% c("samsungena", "chiyoda"),
      "address", geo_precision
    )
  )

companies_area4 %>%
  filter(id %in% c("samsungena", "chiyoda")) %>%
  select(id, lat, lon, geo_precision)

clean_area <- function(df) {
  df %>%
    mutate(
      across(everything(), str_trim),
      county = str_remove(county, regex("\\s+County$", ignore_case = TRUE)),
      county = str_to_title(county),
      county = na_if(county, "Not Available"),
      area = na_if(area, "Unknown"),
      lat = as.character(round(as.numeric(lat), 6)),
      lon = as.character(round(as.numeric(lon), 6)),
      service_specific = str_remove(service_specific, ",$")
    )
}

companies_area4 <- clean_area(companies_area4)
companies_area6 <- clean_area(companies_area6)

stopifnot(
  nrow(companies_area4) == 20,
  nrow(companies_area6) == 9,
  ncol(companies_area4) == 27,
  ncol(companies_area6) == 27,
  identical(names(companies_area4), names(companies_area6))
)

write_csv(
  companies_area4,
  "data/data_companies/companies_area4.csv",
  na = ""
)

write_csv(
  companies_area6,
  "data/data_companies/companies_area6.csv",
  na = ""
)

areas <- 1:9

paths <- file.path(
  "data/data_companies",
  paste0("companies_area", areas, ".csv")
)

companies_compiled <- map_dfr(
  paths,
  ~ read_csv(.x, col_types = cols(.default = col_character()))
)

companies_compiled <- companies_compiled %>%
  mutate(
    category = case_when(
      domain == "8" ~ "texas_agencies",
      domain == "9" ~ "taiwan_agencies",
      TRUE ~ category
    ),
    status = str_to_lower(str_trim(status)),
    status = if_else(status == "not open yet", "planned", status),
    verified = str_to_lower(str_trim(verified)),
    service_chinese = case_when(
      str_to_lower(str_trim(service_chinese)) %in%
        c("unknown", "need inquiry") ~ "Need inquiry",
      TRUE ~ service_chinese
    ),
    lat = round(as.numeric(lat), 6),
    lon = round(as.numeric(lon), 6)
  )

dim(companies_compiled)
companies_compiled %>% count(domain, category)
companies_compiled %>% count(verified)
companies_compiled %>% count(id) %>% filter(n > 1)

## Final Compilation for Companies
write_csv(
  companies_compiled,
  "data/data_companies/companies_compiled.csv",
  na = ""
)