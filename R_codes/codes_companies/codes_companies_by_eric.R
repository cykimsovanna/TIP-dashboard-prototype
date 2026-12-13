# Geocoding for Eric's areas (1, 3, 7, 8, 9)
# ------------------------------------------------------------------
# What it does: fills lat / lon for rows that have a street address
# but no coordinates yet. Rows that already have lat / lon are not
# touched. Nothing else in the CSV files is changed.
#
# How to run: open the project in RStudio (working directory = the
# project root, same as R_codes/template_csv.R), then Source this file.
#
# Geocoders: U.S. Census Bureau first (free, no key). Addresses it
# cannot find are tried again with OpenStreetMap (1 request / second).
# ------------------------------------------------------------------

if (!requireNamespace("tidygeocoder", quietly = TRUE)) {
  install.packages("tidygeocoder")
}

areas <- c(1, 3, 7, 8, 9)
dir_companies <- "data/data_companies"
if (!dir.exists(dir_companies)) {
  stop("Folder data/data_companies not found. Set the working directory to the project root first.")
}

# Suite, floor and building names confuse geocoders, so they are
# removed from the query only. The address column itself is not changed.
clean_address <- function(x) {
  x <- sub("^[^0-9]+,\\s*(?=[0-9])", "", x, perl = TRUE)
  x <- gsub(",?\\s*(Suite|Ste\\.?|Room|Box)\\s+[A-Za-z0-9-]+", "", x, ignore.case = TRUE)
  x <- gsub("\\s*#\\s*[A-Za-z0-9-]+", "", x)
  x <- gsub(",?\\s*[0-9]+(st|nd|rd|th) Floor", "", x, ignore.case = TRUE)
  trimws(x)
}

# Rough box around Texas, to catch a geocoder putting a point in the wrong state.
in_texas <- function(lat, lon) {
  !is.na(lat) & !is.na(lon) & lat > 25.5 & lat < 36.6 & lon > -106.7 & lon < -93.4
}

report <- data.frame()

for (i in areas) {
  f <- file.path(dir_companies, paste0("companies_area", i, ".csv"))
  d <- read.csv(f, colClasses = "character", check.names = FALSE,
                na.strings = character(0), fileEncoding = "UTF-8")

  todo <- which(
    d$lat == "" & d$lon == "" &
      d$state == "TX" &
      d$address != "" &
      !grepl("P\\.?\\s?O\\.?\\s?Box", d$address, ignore.case = TRUE) &
      d$status != "Not open yet"
  )
  if (length(todo) == 0) {
    message("Area ", i, ": nothing to geocode.")
    next
  }

  query <- clean_address(d$address[todo])

  res <- tidygeocoder::geo(address = query, method = "census",
                           lat = "lat", long = "lon", verbose = FALSE)
  lat <- res$lat
  lon <- res$lon
  source <- ifelse(is.na(lat), NA, "census")

  miss <- which(is.na(lat))
  if (length(miss) > 0) {
    res2 <- tidygeocoder::geo(address = query[miss], method = "osm",
                              lat = "lat", long = "lon", verbose = FALSE)
    lat[miss] <- res2$lat
    lon[miss] <- res2$lon
    source[miss] <- ifelse(is.na(res2$lat), NA, "osm")
  }

  ok <- in_texas(lat, lon)
  d$lat[todo[ok]] <- sprintf("%.6f", lat[ok])
  d$lon[todo[ok]] <- sprintf("%.6f", lon[ok])
  d$geo_precision[todo[ok]] <- "address"

  write.csv(d, f, row.names = FALSE, fileEncoding = "UTF-8", na = "")

  report <- rbind(report, data.frame(
    area = i,
    id = d$id[todo],
    query = query,
    lat = ifelse(ok, sprintf("%.6f", lat), ""),
    lon = ifelse(ok, sprintf("%.6f", lon), ""),
    source = ifelse(ok, source, "NOT FOUND"),
    stringsAsFactors = FALSE
  ))
}

# Check this table by eye before committing. Any "NOT FOUND" row
# still needs lat / lon filled in by hand (Google Maps, right click).
print(report, row.names = FALSE)
message(sum(report$source != "NOT FOUND"), " of ", nrow(report), " addresses geocoded.")
