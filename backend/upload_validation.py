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


# Validate the CSV's general format and its column headers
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
        validate_row(row, row_number, errors)

    if errors:
        return None, None, errors

    return headers, rows, []


def validate_food_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_food_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors
    
    return is_usage, []


def validate_swipe_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_swipe_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors
    
    return is_usage, []


def validate_workshop_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_workshop_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors

    return is_usage, []


def validate_scholarship_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_scholarship_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors
    
    return is_usage, []


def validate_counseling_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_counseling_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors
    
    return is_usage, []


def validate_form_usage(headers: dict, rows: list):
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

    errors = []

    for row_number, row in enumerate(rows, start=2):
        validate_form_usage_row(row, row_number, errors)

    if errors:
        return is_usage, errors
    
    return is_usage, []


# Validate each row in the CSV file
def validate_row(row, row_number, errors):
    campus_id = (row.get("campus_id") or "").strip()
    service_name = (row.get("service_name") or "").strip()
    usage_date = (row.get("usage_date") or "").strip()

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


def validate_food_usage_row(row, row_number, errors):
    pounds_of_food = (row.get("pounds_of_food") or "").strip()

    if not pounds_of_food:
        errors.append(
            f"Row {row_number}: pounds_of_food is required"
        )
    else:
        try:
            float(pounds_of_food)
        except ValueError:
            errors.append(
                f"Row {row_number}: pounds_of_food must be a decimal value"
            )


def validate_swipe_usage_row(row, row_number, errors):
    number_of_swipes = (row.get("number_of_swipes") or "").strip()

    if not number_of_swipes:
        errors.append(
            f"Row {row_number}: number_of_swipes is required"
        )
    else:
        try:
            int(number_of_swipes)
        except ValueError:
            errors.append(
                f"Row {row_number}: number_of_swipes must be an integer"
            )


def validate_workshop_usage_row(row, row_number, errors):
    workshop_name = (row.get("workshop_name") or "").strip()
    workshop_length = (row.get("workshop_length") or "").strip()

    if not workshop_name:
        errors.append(
            f"Row {row_number}: workshop_name is required"
        )
    else:
        try:
            str(workshop_name)
        except ValueError:
            errors.append(
                f"Row {row_number}: workshop_name must be a string"
            )

    if not workshop_length:
        errors.append(
            f"Row {row_number}: workshop_length is required"
        )
    else:
        try:
            int(workshop_length)
        except ValueError:
            errors.append(
                f"Row {row_number}: workshop_length must be an integer"
            )


def validate_scholarship_usage_row(row, row_number, errors):
    scholarship_donor = (row.get("scholarship_donor") or "").strip()
    scholarship_value = (row.get("scholarship_value") or "").strip()

    if not scholarship_donor:
        errors.append(
            f"Row {row_number}: scholarship_donor is required"
        )
    else:
        try:
            str(scholarship_donor)
        except ValueError:
            errors.append(
                f"Row {row_number}: scholarship_donor must be a string"
            )

    if not scholarship_value:
        errors.append(
            f"Row {row_number}: scholarship_value is required"
        )
    else:
        try:
            float(scholarship_value)
        except ValueError:
            errors.append(
                f"Row {row_number}: scholarship_value must be a decimal number"
            )


def validate_counseling_usage_row(row, row_number, errors):
    counselor_name = (row.get("counselor_name") or "").strip()
    session_length = (row.get("session_length") or "").strip()
    session_topic = (row.get("session_topic") or "").strip()

    if not counselor_name:
        errors.append(
            f"Row {row_number}: counselor_name is required"
        )
    else:
        try:
            str(counselor_name)
        except ValueError:
            errors.append(
                f"Row {row_number}: counselor_name must be a string"
            )

    if not session_length:
        errors.append(
            f"Row {row_number}: session_length is required"
        )
    else:
        try:
            int(session_length)
        except ValueError:
            errors.append(
                f"Row {row_number}: session_length must be an integer"
            )

    if not session_topic:
        errors.append(
            f"Row {row_number}: session_topic is required"
        )
    else:
        try:
            str(session_topic)
        except ValueError:
            errors.append(
                f"Row {row_number}: session_topic must be a string"
            )


def validate_form_usage_row(row, row_number, errors):
    form_name = (row.get("form_name") or "").strip()

    if not form_name:
        errors.append(
            f"Row {row_number}: form_name is required"
        )
    else:
        try:
            str(form_name)
        except ValueError:
            errors.append(
                f"Row {row_number}: form_name must be a string"
            )