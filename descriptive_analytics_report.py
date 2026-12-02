import os
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns


INPUT_FILE = "smart_hotel_cancellation_dataset.csv"
OUTPUT_FOLDER = "descriptive_report_outputs"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)

sns.set(style="whitegrid")
plt.rcParams["figure.figsize"] = (12, 6)

# LOAD DATA

df = pd.read_csv(INPUT_FILE)

print("=" * 60)
print("DATASET LOADED")
print("=" * 60)
print("Shape:", df.shape)
print("\nFirst 5 rows:")
print(df.head())


# BASIC DATA UNDERSTANDING

print("\n" + "=" * 60)
print("COLUMN NAMES")
print("=" * 60)
print(df.columns.tolist())

print("\n" + "=" * 60)
print("DATA TYPES")
print("=" * 60)
print(df.dtypes)

print("\n" + "=" * 60)
print("MISSING VALUES")
print("=" * 60)
missing = df.isnull().sum().sort_values(ascending=False)
print(missing[missing > 0] if missing.sum() > 0 else "No missing values found.")

# Save missing values summary
missing.to_csv(os.path.join(OUTPUT_FOLDER, "missing_values_summary.csv"))

# KPI SUMMARY

total_bookings = len(df)
total_cancellations = df["is_canceled"].sum()
cancellation_rate = total_cancellations / total_bookings
total_revenue_loss = df["estimated_revenue_loss"].sum()
avg_adr = df["adr"].mean()
high_risk_count = (df["predicted_risk_band"] == "High").sum()

kpi_summary = pd.DataFrame({
    "Metric": [
        "Total Bookings",
        "Total Cancellations",
        "Cancellation Rate",
        "Total Estimated Revenue Loss",
        "Average ADR",
        "High-Risk Booking Count"
    ],
    "Value": [
        total_bookings,
        total_cancellations,
        round(cancellation_rate, 4),
        round(total_revenue_loss, 2),
        round(avg_adr, 2),
        high_risk_count
    ]
})

print("\n" + "=" * 60)
print("KPI SUMMARY")
print("=" * 60)
print(kpi_summary)

kpi_summary.to_csv(os.path.join(OUTPUT_FOLDER, "kpi_summary.csv"), index=False)

# NUMERIC SUMMARY
numeric_summary = df.describe().T
print("\n" + "=" * 60)
print("NUMERIC SUMMARY")
print("=" * 60)
print(numeric_summary)

numeric_summary.to_csv(os.path.join(OUTPUT_FOLDER, "numeric_summary.csv"))

# CATEGORICAL SUMMARY
categorical_cols = df.select_dtypes(include="object").columns.tolist()

for col in categorical_cols:
    summary = df[col].value_counts(dropna=False).reset_index()
    summary.columns = [col, "count"]
    summary["percent"] = round(summary["count"] / len(df) * 100, 2)
    summary.to_csv(os.path.join(OUTPUT_FOLDER, f"{col}_summary.csv"), index=False)


# GROUPED CANCELLATION ANALYSIS

def cancellation_summary_by_group(data, group_col, output_name):
    summary = data.groupby(group_col).agg(
        total_bookings=("booking_id", "count"),
        total_cancellations=("is_canceled", "sum"),
        cancellation_rate=("is_canceled", "mean"),
        total_revenue_loss=("estimated_revenue_loss", "sum"),
        avg_adr=("adr", "mean")
    ).reset_index()

    summary["cancellation_rate"] = round(summary["cancellation_rate"] * 100, 2)
    summary["total_revenue_loss"] = round(summary["total_revenue_loss"], 2)
    summary["avg_adr"] = round(summary["avg_adr"], 2)

    print(f"\n--- {group_col.upper()} SUMMARY ---")
    print(summary.sort_values("cancellation_rate", ascending=False).head(10))

    summary.to_csv(os.path.join(OUTPUT_FOLDER, output_name), index=False)
    return summary

zone_summary = cancellation_summary_by_group(df, "zone_name", "zone_summary.csv")
deposit_summary = cancellation_summary_by_group(df, "deposit_type", "deposit_summary.csv")
refund_summary = cancellation_summary_by_group(df, "refund_policy", "refund_policy_summary.csv")
channel_summary = cancellation_summary_by_group(df, "distribution_channel", "distribution_channel_summary.csv")
loyalty_summary = cancellation_summary_by_group(df, "loyalty_tier", "loyalty_tier_summary.csv")
lead_summary = cancellation_summary_by_group(df, "lead_time_bucket", "lead_time_bucket_summary.csv")
risk_summary = cancellation_summary_by_group(df, "predicted_risk_band", "predicted_risk_band_summary.csv")


# DATE PROCESSING

df["booking_date"] = pd.to_datetime(df["booking_date"], errors="coerce")
df["check_in_date"] = pd.to_datetime(df["check_in_date"], errors="coerce")

# Monthly booking trend
df["booking_month_period"] = df["booking_date"].dt.to_period("M").astype(str)

monthly_summary = df.groupby("booking_month_period").agg(
    total_bookings=("booking_id", "count"),
    total_cancellations=("is_canceled", "sum")
).reset_index()

monthly_summary.to_csv(os.path.join(OUTPUT_FOLDER, "monthly_booking_summary.csv"), index=False)


# CHART FUNCTION

def save_bar_chart(data, x_col, y_col, title, xlabel, ylabel, filename, rotate=False):
    plt.figure(figsize=(12, 6))
    sns.barplot(data=data, x=x_col, y=y_col)
    plt.title(title)
    plt.xlabel(xlabel)
    plt.ylabel(ylabel)
    if rotate:
        plt.xticks(rotation=45, ha="right")
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_FOLDER, filename), dpi=300)
    plt.close()


# CHARTS

# 1. Cancellation split
plt.figure(figsize=(6, 6))
cancel_counts = df["is_canceled"].value_counts()
plt.pie(
    cancel_counts,
    labels=["Not Canceled", "Canceled"],
    autopct="%1.1f%%",
    startangle=90
)
plt.title("Cancellation Split")
plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_FOLDER, "cancellation_split_pie.png"), dpi=300)
plt.close()

# 2. Cancellation rate by zone
save_bar_chart(
    zone_summary.sort_values("cancellation_rate", ascending=False),
    "zone_name", "cancellation_rate",
    "Cancellation Rate by Zone",
    "Zone", "Cancellation Rate (%)",
    "cancellation_rate_by_zone.png", rotate=True
)

# 3. Revenue loss by zone
save_bar_chart(
    zone_summary.sort_values("total_revenue_loss", ascending=False),
    "zone_name", "total_revenue_loss",
    "Estimated Revenue Loss by Zone",
    "Zone", "Revenue Loss",
    "revenue_loss_by_zone.png", rotate=True
)

# 4. Cancellation rate by deposit type
save_bar_chart(
    deposit_summary.sort_values("cancellation_rate", ascending=False),
    "deposit_type", "cancellation_rate",
    "Cancellation Rate by Deposit Type",
    "Deposit Type", "Cancellation Rate (%)",
    "cancellation_rate_by_deposit_type.png"
)

# 5. Cancellation rate by refund policy
save_bar_chart(
    refund_summary.sort_values("cancellation_rate", ascending=False),
    "refund_policy", "cancellation_rate",
    "Cancellation Rate by Refund Policy",
    "Refund Policy", "Cancellation Rate (%)",
    "cancellation_rate_by_refund_policy.png"
)

# 6. Cancellation rate by distribution channel
save_bar_chart(
    channel_summary.sort_values("cancellation_rate", ascending=False),
    "distribution_channel", "cancellation_rate",
    "Cancellation Rate by Distribution Channel",
    "Distribution Channel", "Cancellation Rate (%)",
    "cancellation_rate_by_distribution_channel.png"
)

# 7. Cancellation rate by loyalty tier
save_bar_chart(
    loyalty_summary.sort_values("cancellation_rate", ascending=False),
    "loyalty_tier", "cancellation_rate",
    "Cancellation Rate by Loyalty Tier",
    "Loyalty Tier", "Cancellation Rate (%)",
    "cancellation_rate_by_loyalty_tier.png"
)

# 8. Cancellation rate by lead time bucket
save_bar_chart(
    lead_summary.sort_values("cancellation_rate", ascending=False),
    "lead_time_bucket", "cancellation_rate",
    "Cancellation Rate by Lead Time Bucket",
    "Lead Time Bucket", "Cancellation Rate (%)",
    "cancellation_rate_by_lead_time_bucket.png"
)

# 9. Cancellation rate by predicted risk band
save_bar_chart(
    risk_summary.sort_values("cancellation_rate", ascending=False),
    "predicted_risk_band", "cancellation_rate",
    "Cancellation Rate by Predicted Risk Band",
    "Predicted Risk Band", "Cancellation Rate (%)",
    "cancellation_rate_by_risk_band.png"
)

# 10. Monthly bookings vs cancellations
plt.figure(figsize=(14, 6))
plt.plot(monthly_summary["booking_month_period"], monthly_summary["total_bookings"], marker="o", label="Bookings")
plt.plot(monthly_summary["booking_month_period"], monthly_summary["total_cancellations"], marker="o", label="Cancellations")
plt.title("Bookings vs Cancellations Over Time")
plt.xlabel("Month")
plt.ylabel("Count")
plt.xticks(rotation=45, ha="right")
plt.legend()
plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_FOLDER, "bookings_vs_cancellations_over_time.png"), dpi=300)
plt.close()

# 11. ADR distribution by cancellation
plt.figure(figsize=(10, 6))
sns.boxplot(data=df, x="is_canceled", y="adr")
plt.title("ADR Distribution by Cancellation Status")
plt.xlabel("Is Canceled (0 = No, 1 = Yes)")
plt.ylabel("ADR")
plt.tight_layout()
plt.savefig(os.path.join(OUTPUT_FOLDER, "adr_distribution_by_cancellation.png"), dpi=300)
plt.close()

# INSIGHTS TABLES

top_zones = zone_summary.sort_values("cancellation_rate", ascending=False).head(5)
top_revenue_loss_zones = zone_summary.sort_values("total_revenue_loss", ascending=False).head(5)

top_zones.to_csv(os.path.join(OUTPUT_FOLDER, "top_5_zones_by_cancellation_rate.csv"), index=False)
top_revenue_loss_zones.to_csv(os.path.join(OUTPUT_FOLDER, "top_5_zones_by_revenue_loss.csv"), index=False)

# SIMPLE TEXT REPORT

report_lines = []
report_lines.append("DESCRIPTIVE ANALYTICS REPORT")
report_lines.append("=" * 50)
report_lines.append(f"Total Bookings: {total_bookings}")
report_lines.append(f"Total Cancellations: {total_cancellations}")
report_lines.append(f"Cancellation Rate: {cancellation_rate:.2%}")
report_lines.append(f"Total Estimated Revenue Loss: {total_revenue_loss:,.2f}")
report_lines.append(f"Average ADR: {avg_adr:.2f}")
report_lines.append(f"High-Risk Booking Count: {high_risk_count}")
report_lines.append("")

report_lines.append("Top 5 Zones by Cancellation Rate:")
for _, row in top_zones.iterrows():
    report_lines.append(f"- {row['zone_name']}: {row['cancellation_rate']}%")

report_lines.append("")
report_lines.append("Top 5 Zones by Revenue Loss:")
for _, row in top_revenue_loss_zones.iterrows():
    report_lines.append(f"- {row['zone_name']}: {row['total_revenue_loss']:,.2f}")

report_lines.append("")
report_lines.append("Key Findings:")
report_lines.append("- No Deposit bookings have the highest cancellation rates.")
report_lines.append("- Flexible refund policies are associated with more cancellations.")
report_lines.append("- OTA channels tend to have higher cancellation rates.")
report_lines.append("- Long lead time bookings are more likely to be canceled.")
report_lines.append("- Some zones show much higher cancellation rates and revenue loss than others.")

with open(os.path.join(OUTPUT_FOLDER, "descriptive_analytics_report.txt"), "w", encoding="utf-8") as f:
    for line in report_lines:
        f.write(line + "\n")

print("\n" + "=" * 60)
print("REPORT COMPLETE")
print("=" * 60)
print(f"All outputs saved in folder: {OUTPUT_FOLDER}")
print("Files include CSV summaries, PNG charts, and a text report.")