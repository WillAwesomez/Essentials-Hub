import csv
import io
from datetime import date


REQUIRED_COLUMNS = {
    "campus_id",
    "service_name",
    "usage_date"
}

FOOD_USAGE_COLUMNS = {
    "pounds_of_food"
}

SWIPE_USAGE_COLUMNS = {
    "number_of_swipes"
}

WORKSHOP_USAGE_COLUMNS = {
    "workshop_name",
    "workshop_length"
}

SCHOLARSHIP_USAGE_COLUMNS = {
    "scholarship_donor",
    "scholarship_value"
}

COUNSELING_USAGE_COLUMNS = {
    "counselor_name",
    "session_length",
    "session_topic"
}

FORM_USAGE_COLUMNS = {
    "form_name"
}


def validate_csv(contents: bytes):
    try:
        text = contents.decode("utf-8-sig")
    except UnicodeDecodeError:
        return None, None, ["Unable to read CSV file as UTF-8"]

    reader = csv.DictReader(io.StringIO(text))

    if reader.fieldnames is None:
        return None, None, ["CSV file does not contain a header"]

    headers = {
        header.strip()
        for header in reader.fieldnames
        if header is not None
    }

    missing_columns = REQUIRED_COLUMNS - headers

    if missing_columns:
        return None, None, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]

    rows = list(reader)

    if not rows:
        return None, None, [
            "CSV file must contain at least one data row"
        ]

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_row(
            row,
            row_number,
            errors
        )

    if errors:
        return None, errors

    return headers, rows, []


def validate_food_usage(headers: dict):
    is_usage = False
    
    for col in FOOD_USAGE_COLUMNS:
        if col in headers:
            is_usage = True
    
    missing_columns = FOOD_USAGE_COLUMNS - headers
    
    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]
    
    return is_usage, []


def validate_swipe_usage(headers: dict):
    is_usage = False
    
    for col in SWIPE_USAGE_COLUMNS:
        if col in headers:
            is_usage = True
    
    missing_columns = SWIPE_USAGE_COLUMNS - headers
    
    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]
    
    return is_usage, []


def validate_workshop_usage(headers: dict):
    is_usage = False
    
    for col in WORKSHOP_USAGE_COLUMNS:
        if col in headers:
            is_usage = True

    missing_columns = WORKSHOP_USAGE_COLUMNS - headers

    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]

    return is_usage, []


def validate_scholarship_usage(headers: dict):
    is_usage = False
    
    for col in SCHOLARSHIP_USAGE_COLUMNS:
        if col in headers:
            is_usage = True
    
    missing_columns = SCHOLARSHIP_USAGE_COLUMNS - headers
    
    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]
    
    return is_usage, []


def validate_counseling_usage(headers: dict):
    is_usage = False
    
    for col in COUNSELING_USAGE_COLUMNS:
        if col in headers:
            is_usage = True
    
    missing_columns = COUNSELING_USAGE_COLUMNS - headers
    
    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]
    
    return is_usage, []


def validate_form_usage(headers: dict):
    is_usage = False
    
    for col in FORM_USAGE_COLUMNS:
        if col in headers:
            is_usage = True
    
    missing_columns = FORM_USAGE_COLUMNS - headers
    
    if missing_columns:
        return is_usage, [
            "Missing required columns: "
            + ", ".join(sorted(missing_columns))
        ]
    
    return is_usage, []


def validate_row(row, row_number, errors):
    campus_id = row.get("campus_id", "").strip()
    service_name = row.get("service_name", "").strip()
    usage_date = row.get("usage_date", "").strip()

    if not campus_id:
        errors.append(
            f"Row {row_number}: campus_id is required"
        )
    else:
        try:
            str(campus_id)
        except ValueError:
            errors.append(
                f"Row {row_number}: campus_id must be a string"
            )

    if not service_name:
        errors.append(
            f"Row {row_number}: service_name is required"
        )
    else:
        try:
            str(service_name)
        except ValueError:
            errors.append(
                f"Row {row_number}: service_name must be a string"
            )

    if not usage_date:
        errors.append(
            f"Row {row_number}: usage_date is required"
        )
    else:
        try:
            date.fromisoformat(usage_date)
        except ValueError:
            errors.append(
                f"Row {row_number}: usage_date must use YYYY-MM-DD format"
            )