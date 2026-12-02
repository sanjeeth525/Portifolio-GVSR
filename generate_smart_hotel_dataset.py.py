import pandas as pd
import numpy as np
from datetime import timedelta


# CONFIG

NUM_ROWS = 12000
RANDOM_SEED = 42
OUTPUT_FILE = "smart_hotel_cancellation_dataset.csv"

np.random.seed(RANDOM_SEED)


# REFERENCE DATA

hotel_names = [
    "Metropolitan Grand Hotel",
    "Skyline Business Suites",
    "Harbor View Resort",
    "Central Park Boutique",
    "Empire Plaza Hotel"
]

hotel_types = ["Luxury", "Business", "Resort", "Budget", "Boutique"]
hotel_type_weights = [0.18, 0.28, 0.18, 0.16, 0.20]

customer_types = ["Transient", "Transient-Party", "Corporate", "Group", "Contract"]
customer_type_weights = [0.42, 0.18, 0.20, 0.12, 0.08]

loyalty_tiers = ["No Loyalty", "Silver", "Gold", "Platinum"]
loyalty_weights = [0.48, 0.24, 0.18, 0.10]

age_groups = ["18-25", "26-35", "36-50", "51+"]
age_weights = [0.15, 0.35, 0.32, 0.18]

family_types = ["Solo", "Couple", "Family", "Business Traveler", "Group Traveler"]
family_weights = [0.15, 0.26, 0.22, 0.22, 0.15]

market_segments = [
    "Online Travel Agent", "Direct", "Corporate",
    "Offline Travel Agent", "Groups", "Aviation"
]
market_segment_weights = [0.32, 0.23, 0.17, 0.12, 0.11, 0.05]

distribution_channels = ["Direct", "OTA", "Corporate Portal", "Travel Agent"]
distribution_weights = [0.28, 0.42, 0.15, 0.15]

booking_source_apps = [
    "Hotel Website", "Mobile App", "Booking.com",
    "Expedia", "Corporate Portal", "Walk-in"
]
booking_source_weights = [0.20, 0.14, 0.28, 0.18, 0.12, 0.08]

device_types = ["Desktop", "Mobile", "Tablet"]
device_weights = [0.42, 0.48, 0.10]

room_types = ["Standard", "Deluxe", "Suite", "Executive", "Family"]
room_type_weights = [0.34, 0.28, 0.12, 0.14, 0.12]

deposit_types = ["No Deposit", "Partial Deposit", "Full Deposit"]
deposit_weights = [0.58, 0.27, 0.15]

refund_policies = ["Flexible", "Moderate", "Strict", "Non-Refundable"]
refund_policy_weights = [0.35, 0.30, 0.20, 0.15]

payment_methods = ["Credit Card", "Debit Card", "Pay at Hotel", "Digital Wallet", "Bank Transfer"]
payment_weights = [0.42, 0.18, 0.20, 0.12, 0.08]

meal_plans = ["Room Only", "Breakfast", "Half Board", "Full Board", "All Inclusive"]
meal_weights = [0.28, 0.34, 0.18, 0.12, 0.08]

booking_seasons = ["Peak", "Shoulder", "Off-Season"]
season_weights = [0.34, 0.36, 0.30]

# One-city / multi-zone setup
zones = [
    {
        "zone_name": "Midtown",
        "zone_type": "Business",
        "latitude": 40.7549,
        "longitude": -73.9840,
        "tourist_area_flag": 0,
        "business_district_flag": 1,
        "airport_proximity": "Far",
        "local_demand_index": 1.20,
        "base_cancel_adjustment": -0.10
    },
    {
        "zone_name": "Downtown",
        "zone_type": "Mixed Use",
        "latitude": 40.7060,
        "longitude": -74.0086,
        "tourist_area_flag": 0,
        "business_district_flag": 1,
        "airport_proximity": "Far",
        "local_demand_index": 1.05,
        "base_cancel_adjustment": -0.02
    },
    {
        "zone_name": "Financial District",
        "zone_type": "Business",
        "latitude": 40.7075,
        "longitude": -74.0113,
        "tourist_area_flag": 0,
        "business_district_flag": 1,
        "airport_proximity": "Far",
        "local_demand_index": 1.18,
        "base_cancel_adjustment": -0.12
    },
    {
        "zone_name": "Upper East Side",
        "zone_type": "Luxury",
        "latitude": 40.7736,
        "longitude": -73.9566,
        "tourist_area_flag": 0,
        "business_district_flag": 0,
        "airport_proximity": "Far",
        "local_demand_index": 1.10,
        "base_cancel_adjustment": -0.08
    },
    {
        "zone_name": "Upper West Side",
        "zone_type": "Family",
        "latitude": 40.7870,
        "longitude": -73.9754,
        "tourist_area_flag": 0,
        "business_district_flag": 0,
        "airport_proximity": "Far",
        "local_demand_index": 1.00,
        "base_cancel_adjustment": -0.03
    },
    {
        "zone_name": "Chelsea",
        "zone_type": "Mixed Use",
        "latitude": 40.7465,
        "longitude": -74.0014,
        "tourist_area_flag": 0,
        "business_district_flag": 0,
        "airport_proximity": "Far",
        "local_demand_index": 1.02,
        "base_cancel_adjustment": 0.00
    },
    {
        "zone_name": "SoHo",
        "zone_type": "Tourist",
        "latitude": 40.7233,
        "longitude": -74.0030,
        "tourist_area_flag": 1,
        "business_district_flag": 0,
        "airport_proximity": "Far",
        "local_demand_index": 1.08,
        "base_cancel_adjustment": 0.10
    },
    {
        "zone_name": "Brooklyn Waterfront",
        "zone_type": "Tourist",
        "latitude": 40.7003,
        "longitude": -73.9967,
        "tourist_area_flag": 1,
        "business_district_flag": 0,
        "airport_proximity": "Medium",
        "local_demand_index": 0.95,
        "base_cancel_adjustment": 0.18
    },
    {
        "zone_name": "Queens Airport Corridor",
        "zone_type": "Airport",
        "latitude": 40.7282,
        "longitude": -73.7949,
        "tourist_area_flag": 0,
        "business_district_flag": 0,
        "airport_proximity": "Near",
        "local_demand_index": 0.92,
        "base_cancel_adjustment": 0.30
    },
    {
        "zone_name": "Jersey City Business Hub",
        "zone_type": "Business",
        "latitude": 40.7178,
        "longitude": -74.0431,
        "tourist_area_flag": 0,
        "business_district_flag": 1,
        "airport_proximity": "Medium",
        "local_demand_index": 1.03,
        "base_cancel_adjustment": 0.03
    }
]
zone_weights = [0.14, 0.10, 0.08, 0.08, 0.08, 0.10, 0.10, 0.12, 0.12, 0.08]

reserved_room_map = {
    "Standard": "A",
    "Deluxe": "B",
    "Suite": "C",
    "Executive": "D",
    "Family": "E"
}


# HELPERS

def weighted_choice(options, weights, size=1):
    return np.random.choice(options, size=size, p=np.array(weights) / np.sum(weights))

def random_dates(start, end, n):
    start = pd.to_datetime(start)
    end = pd.to_datetime(end)
    days = (end - start).days
    return start + pd.to_timedelta(np.random.randint(0, days + 1, n), unit="D")

def sigmoid(x):
    return 1 / (1 + np.exp(-x))

def lead_time_bucket(x):
    if x <= 7:
        return "Last Minute"
    elif x <= 30:
        return "Short Lead"
    elif x <= 90:
        return "Medium Lead"
    return "Long Lead"

def booking_value_segment(x):
    if x < 250:
        return "Low Value"
    elif x < 700:
        return "Medium Value"
    return "High Value"

def commitment_level(deposit_type, refund_policy, loyalty_tier, installment_booking_flag):
    score = 0
    if deposit_type == "Full Deposit":
        score += 2
    elif deposit_type == "Partial Deposit":
        score += 1

    if refund_policy == "Non-Refundable":
        score += 2
    elif refund_policy == "Strict":
        score += 1

    if loyalty_tier in ["Gold", "Platinum"]:
        score += 1

    if installment_booking_flag == 1:
        score += 1

    if score <= 1:
        return "Low Commitment"
    elif score <= 3:
        return "Medium Commitment"
    return "High Commitment"

def risk_band(prob):
    if prob < 0.30:
        return "Low"
    elif prob < 0.60:
        return "Medium"
    return "High"

def safe_choice_from_family(family_type):
    if family_type == "Solo":
        adults = 1
        children = np.random.choice([0, 0, 0, 1])
    elif family_type == "Couple":
        adults = 2
        children = np.random.choice([0, 0, 1])
    elif family_type == "Family":
        adults = np.random.choice([2, 2, 3, 4])
        children = np.random.choice([1, 2, 2, 3])
    elif family_type == "Business Traveler":
        adults = 1
        children = 0
    else:  # Group Traveler
        adults = np.random.choice([2, 3, 4])
        children = np.random.choice([0, 1, 2])
    babies = np.random.choice([0, 0, 0, 1])
    return adults, children, babies

def create_customer_profile_text(row):
    parts = [
        f"{row['lead_time_bucket'].lower()} booking",
        row["deposit_type"].lower(),
        row["distribution_channel"].lower(),
        f"{row['loyalty_tier'].lower()} loyalty guest",
        row["refund_policy"].lower() + " refund policy",
        row["zone_type"].lower() + " zone",
    ]

    if row["previous_cancellations"] > 0:
        parts.append("prior cancellation history")
    else:
        parts.append("no prior cancellation history")

    if row["promo_code_used"] == 1:
        parts.append("promo booking")

    if row["repeat_guest_flag"] == 1:
        parts.append("repeat guest")

    if row["special_requests_count"] >= 3:
        parts.append("many special requests")

    return ", ".join(parts)


# BASE TABLE

df = pd.DataFrame({
    "booking_id": [f"BKG{str(i).zfill(6)}" for i in range(1, NUM_ROWS + 1)],
    "customer_id": [f"CUST{str(i).zfill(6)}" for i in np.random.randint(1, 5000, NUM_ROWS)],
    "hotel_id": weighted_choice([f"HTL0{i}" for i in range(1, 6)], [0.20]*5, NUM_ROWS),
    "hotel_name": weighted_choice(hotel_names, [0.20]*5, NUM_ROWS),
    "hotel_type": weighted_choice(hotel_types, hotel_type_weights, NUM_ROWS),
    "booking_date": random_dates("2024-01-01", "2025-12-31", NUM_ROWS),
    "customer_type": weighted_choice(customer_types, customer_type_weights, NUM_ROWS),
    "loyalty_tier": weighted_choice(loyalty_tiers, loyalty_weights, NUM_ROWS),
    "age_group": weighted_choice(age_groups, age_weights, NUM_ROWS),
    "family_type": weighted_choice(family_types, family_weights, NUM_ROWS),
    "market_segment": weighted_choice(market_segments, market_segment_weights, NUM_ROWS),
    "distribution_channel": weighted_choice(distribution_channels, distribution_weights, NUM_ROWS),
    "booking_source_app": weighted_choice(booking_source_apps, booking_source_weights, NUM_ROWS),
    "device_type": weighted_choice(device_types, device_weights, NUM_ROWS),
    "room_type": weighted_choice(room_types, room_type_weights, NUM_ROWS),
    "deposit_type": weighted_choice(deposit_types, deposit_weights, NUM_ROWS),
    "refund_policy": weighted_choice(refund_policies, refund_policy_weights, NUM_ROWS),
    "payment_method": weighted_choice(payment_methods, payment_weights, NUM_ROWS),
    "promo_code_used": np.random.choice([0, 1], size=NUM_ROWS, p=[0.72, 0.28]),
    "installment_booking_flag": np.random.choice([0, 1], size=NUM_ROWS, p=[0.84, 0.16]),
    "meal_plan": weighted_choice(meal_plans, meal_weights, NUM_ROWS),
    "booking_season": weighted_choice(booking_seasons, season_weights, NUM_ROWS)
})


# ASSIGNING ZONE

zone_indices = np.random.choice(np.arange(len(zones)), size=NUM_ROWS, p=np.array(zone_weights) / np.sum(zone_weights))
zone_df = pd.DataFrame([zones[i] for i in zone_indices])
df = pd.concat([df.reset_index(drop=True), zone_df.reset_index(drop=True)], axis=1)
df["city"] = "New York Metro"

# add small jitter for map points
df["latitude"] = df["latitude"] + np.random.normal(0, 0.008, NUM_ROWS)
df["longitude"] = df["longitude"] + np.random.normal(0, 0.008, NUM_ROWS)


# STAY / DATE FIELDS

df["lead_time"] = np.random.randint(0, 366, NUM_ROWS)
df["check_in_date"] = df["booking_date"] + pd.to_timedelta(df["lead_time"], unit="D")

# nights by hotel type / family type
base_nights = np.random.choice([1, 2, 3, 4, 5, 6, 7], size=NUM_ROWS, p=[0.10, 0.22, 0.22, 0.16, 0.12, 0.10, 0.08])
family_bonus = np.where(df["family_type"].eq("Family"), 1, 0) + np.where(df["hotel_type"].eq("Resort"), 1, 0)
df["nights_stayed"] = np.clip(base_nights + family_bonus, 1, 14)

df["weekend_nights"] = np.minimum(
    np.random.binomial(df["nights_stayed"].astype(int), 0.35),
    df["nights_stayed"]
)
df["weekday_nights"] = df["nights_stayed"] - df["weekend_nights"]
df["check_out_date"] = df["check_in_date"] + pd.to_timedelta(df["nights_stayed"], unit="D")

df["booking_month"] = df["booking_date"].dt.month_name()
df["weekend_flag"] = np.where(df["weekend_nights"] > 0, 1, 0)

# holiday / event season synthetic logic
holiday_months = ["November", "December", "July"]
event_months = ["May", "June", "September", "October"]
df["holiday_flag"] = df["check_in_date"].dt.month_name().isin(holiday_months).astype(int)
df["event_season_flag"] = df["check_in_date"].dt.month_name().isin(event_months).astype(int)


# BOOKING DETAILS
adults_list, children_list, babies_list = [], [], []
for ft in df["family_type"]:
    a, c, b = safe_choice_from_family(ft)
    adults_list.append(a)
    children_list.append(c)
    babies_list.append(b)

df["adults"] = adults_list
df["children"] = children_list
df["babies"] = babies_list

# repeat guest / previous history linked to loyalty
repeat_guest_probs = df["loyalty_tier"].map({
    "None": 0.08, "Silver": 0.22, "Gold": 0.38, "Platinum": 0.55
}).values
df["repeat_guest_flag"] = (np.random.rand(NUM_ROWS) < repeat_guest_probs).astype(int)

prev_cancel_lambda = (
    0.25
    + 0.45 * (df["distribution_channel"] == "OTA").astype(int)
    + 0.30 * (df["refund_policy"] == "Flexible").astype(int)
    + 0.20 * (df["deposit_type"] == "No Deposit").astype(int)
)
df["previous_cancellations"] = np.clip(np.random.poisson(prev_cancel_lambda), 0, 5)

prev_no_show_lambda = (
    0.08
    + 0.16 * (df["distribution_channel"] == "OTA").astype(int)
    + 0.10 * (df["airport_proximity"] == "Near").astype(int)
)
df["previous_no_shows"] = np.clip(np.random.poisson(prev_no_show_lambda), 0, 3)

df["guest_rating_history"] = np.round(
    np.clip(
        np.random.normal(
            4.1
            - 0.25 * (df["previous_cancellations"] > 0).astype(int)
            - 0.18 * (df["previous_no_shows"] > 0).astype(int)
            + 0.20 * (df["repeat_guest_flag"] == 1).astype(int),
            0.35
        ),
        2.5,
        5.0
    ),
    1
)

# room mapping
df["reserved_room_type"] = df["room_type"].map(reserved_room_map)
room_assignment_shift = np.random.choice([0, 0, 0, 1, -1], size=NUM_ROWS, p=[0.70, 0.10, 0.05, 0.10, 0.05])

room_order = ["A", "B", "C", "D", "E"]
room_to_idx = {r: i for i, r in enumerate(room_order)}
idx_to_room = {i: r for i, r in enumerate(room_order)}

assigned = []
for r, shift in zip(df["reserved_room_type"], room_assignment_shift):
    idx = room_to_idx[r]
    new_idx = min(max(idx + shift, 0), len(room_order) - 1)
    assigned.append(idx_to_room[new_idx])
df["assigned_room_type"] = assigned

df["booking_changes"] = np.clip(
    np.random.poisson(
        0.4
        + 0.4 * (df["lead_time"] > 90).astype(int)
        + 0.3 * (df["distribution_channel"] == "OTA").astype(int)
    ),
    0,
    4
)

df["special_requests_count"] = np.clip(
    np.random.poisson(
        0.8
        + 0.5 * (df["hotel_type"].isin(["Luxury", "Resort"])).astype(int)
        + 0.4 * (df["family_type"] == "Family").astype(int)
    ),
    0,
    5
)

# weather risk score
zone_weather_base = {
    "Business": 3,
    "Mixed Use": 4,
    "Luxury": 3,
    "Family": 4,
    "Tourist": 6,
    "Airport": 7
}
df["weather_risk_score"] = np.clip(
    np.round(
        df["zone_type"].map(zone_weather_base)
        + np.random.normal(0, 1.5, NUM_ROWS)
        + 1.2 * (df["booking_season"] == "Off-Season").astype(int)
    ),
    1,
    10
).astype(int)


# ADR / VALUE FIELDS

hotel_type_base_adr = {
    "Luxury": 280,
    "Business": 185,
    "Resort": 240,
    "Budget": 95,
    "Boutique": 210
}

room_type_add = {
    "Standard": 0,
    "Deluxe": 45,
    "Suite": 120,
    "Executive": 75,
    "Family": 55
}

zone_type_add = {
    "Business": 30,
    "Mixed Use": 15,
    "Luxury": 40,
    "Family": 10,
    "Tourist": 25,
    "Airport": -10
}

season_add = {
    "Peak": 35,
    "Shoulder": 10,
    "Off-Season": -20
}

df["adr"] = np.round(
    np.clip(
        df["hotel_type"].map(hotel_type_base_adr)
        + df["room_type"].map(room_type_add)
        + df["zone_type"].map(zone_type_add)
        + df["booking_season"].map(season_add)
        + np.random.normal(0, 18, NUM_ROWS),
        60,
        450
    ),
    2
)

df["estimated_booking_value"] = np.round(df["adr"] * df["nights_stayed"], 2)


# DERIVED FIELDS

df["lead_time_bucket"] = df["lead_time"].apply(lead_time_bucket)

df["booking_value_segment"] = df["estimated_booking_value"].apply(booking_value_segment)

df["commitment_level"] = [
    commitment_level(d, r, l, i)
    for d, r, l, i in zip(
        df["deposit_type"], df["refund_policy"], df["loyalty_tier"], df["installment_booking_flag"]
    )
]


# CANCELLATION PROBABILITY LOGIC

score = -2.0  # baseline

score += np.where(df["lead_time"] > 120, 0.80, 0)
score += np.where((df["lead_time"] > 60) & (df["lead_time"] <= 120), 0.35, 0)

score += np.where(df["deposit_type"] == "No Deposit", 0.75, 0)
score += np.where(df["deposit_type"] == "Partial Deposit", 0.18, 0)
score += np.where(df["deposit_type"] == "Full Deposit", -0.60, 0)

score += np.where(df["refund_policy"] == "Flexible", 0.50, 0)
score += np.where(df["refund_policy"] == "Moderate", 0.18, 0)
score += np.where(df["refund_policy"] == "Strict", -0.18, 0)
score += np.where(df["refund_policy"] == "Non-Refundable", -0.70, 0)

score += np.where(df["distribution_channel"] == "OTA", 0.40, 0)
score += np.where(df["distribution_channel"] == "Direct", -0.12, 0)
score += np.where(df["distribution_channel"] == "Corporate Portal", -0.22, 0)

score += np.where(df["booking_source_app"].isin(["Booking.com", "Expedia"]), 0.28, 0)
score += np.where(df["booking_source_app"] == "Walk-in", -0.25, 0)
score += np.where(df["booking_source_app"] == "Corporate Portal", -0.22, 0)

score += np.where(df["loyalty_tier"] == "None", 0.32, 0)
score += np.where(df["loyalty_tier"] == "Silver", 0.08, 0)
score += np.where(df["loyalty_tier"] == "Gold", -0.18, 0)
score += np.where(df["loyalty_tier"] == "Platinum", -0.30, 0)

score += 0.30 * df["previous_cancellations"]
score += 0.24 * df["previous_no_shows"]

score += np.where(df["promo_code_used"] == 1, 0.15, 0)
score += np.where(df["installment_booking_flag"] == 1, -0.10, 0)

score += np.where(df["repeat_guest_flag"] == 1, -0.25, 0)
score += np.where(df["customer_type"] == "Corporate", -0.20, 0)
score += np.where(df["customer_type"] == "Group", 0.10, 0)
score += np.where(df["customer_type"] == "Contract", -0.15, 0)

score += np.where(df["tourist_area_flag"] == 1, 0.12, 0)
score += np.where(df["airport_proximity"] == "Near", 0.20, 0)
score += np.where(df["business_district_flag"] == 1, -0.08, 0)

score += 0.06 * (df["weather_risk_score"] - 5)
score += 0.12 * df["booking_changes"]

score += np.where(
    (df["zone_type"] == "Tourist") & (df["booking_season"] == "Off-Season"),
    0.22,
    0
)

score += np.where(
    (df["zone_type"] == "Business") & (df["weekday_nights"] >= 2),
    -0.10,
    0
)

score += df["base_cancel_adjustment"].values

# small random noise to avoid looking too perfect
score += np.random.normal(0, 0.18, NUM_ROWS)

df["cancellation_probability"] = np.round(sigmoid(score), 4)
df["is_canceled"] = (np.random.rand(NUM_ROWS) < df["cancellation_probability"]).astype(int)

# predicted risk band for UI
df["predicted_risk_band"] = df["cancellation_probability"].apply(risk_band)

# revenue loss
df["estimated_revenue_loss"] = np.where(
    df["is_canceled"] == 1,
    np.round(df["estimated_booking_value"], 2),
    0.0
)

# derived customer profile text
df["customer_profile_text"] = df.apply(create_customer_profile_text, axis=1)

# reservation-style fields for familiarity
df["reservation_status"] = np.where(df["is_canceled"] == 1, "Canceled", "Check-Out")
df["reservation_status_date"] = np.where(
    df["is_canceled"] == 1,
    (df["check_in_date"] - pd.to_timedelta(np.random.randint(1, 45, NUM_ROWS), unit="D")).astype("datetime64[ns]"),
    df["check_out_date"]
)

# drop helper
df.drop(columns=["base_cancel_adjustment"], inplace=True)

# reorder columns
column_order = [
    "booking_id", "customer_id", "hotel_id", "hotel_name", "hotel_type",
    "booking_date", "check_in_date", "check_out_date",
    "lead_time", "nights_stayed", "weekend_nights", "weekday_nights",
    "booking_month", "booking_season", "weekend_flag", "holiday_flag", "event_season_flag",
    "customer_type", "loyalty_tier", "repeat_guest_flag", "age_group", "family_type",
    "adults", "children", "babies", "previous_cancellations", "previous_no_shows",
    "guest_rating_history",
    "market_segment", "distribution_channel", "booking_source_app", "device_type",
    "room_type", "reserved_room_type", "assigned_room_type",
    "booking_changes", "deposit_type", "refund_policy", "payment_method",
    "promo_code_used", "installment_booking_flag", "adr", "estimated_booking_value",
    "special_requests_count", "meal_plan",
    "city", "zone_name", "zone_type", "latitude", "longitude",
    "tourist_area_flag", "business_district_flag", "airport_proximity",
    "local_demand_index", "weather_risk_score",
    "lead_time_bucket", "booking_value_segment", "commitment_level",
    "customer_profile_text", "predicted_risk_band",
    "estimated_revenue_loss", "cancellation_probability", "is_canceled",
    "reservation_status", "reservation_status_date"
]
df = df[column_order]

# save
df.to_csv(OUTPUT_FILE, index=False)


print(f"Dataset saved to: {OUTPUT_FILE}")
print(f"Rows, Columns: {df.shape}")
print(f"Overall cancellation rate: {df['is_canceled'].mean():.2%}")
print("\nCancellation rate by zone:")
print(df.groupby("zone_name")["is_canceled"].mean().sort_values(ascending=False).round(3))
print("\nSample rows:")
print(df.head())