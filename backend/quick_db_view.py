import sqlite3

# Connect to database
conn = sqlite3.connect('lokdrishti_dev.db')
cursor = conn.cursor()

print("📊 Lok Drishti Database Viewer")
print("=" * 50)

# Get all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()

print("\n🗂️ Tables in database:")
for table in tables:
    table_name = table[0]
    cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
    count = cursor.fetchone()[0]
    print(f"   - {table_name}: {count} records")

print("\n" + "=" * 50)

# Show users table
print("\n👥 USERS Table:")
cursor.execute("SELECT * FROM users LIMIT 3")
users = cursor.fetchall()
if users:
    cursor.execute("PRAGMA table_info(users)")
    columns = [col[1] for col in cursor.fetchall()]
    print(f"Columns: {', '.join(columns[:6])}...")  # Show first 6 columns
    for i, user in enumerate(users, 1):
        print(f"  User {i}: ID={user[0]}, Email={user[1]}, Name={user[3]}, Admin={user[6]}")
else:
    print("  No users found")

# Show reports table
print("\n📋 REPORTS Table:")
cursor.execute("SELECT * FROM reports LIMIT 3")
reports = cursor.fetchall()
if reports:
    cursor.execute("PRAGMA table_info(reports)")
    columns = [col[1] for col in cursor.fetchall()]
    print(f"Columns: {', '.join(columns[:8])}...")  # Show first 8 columns
    for i, report in enumerate(reports, 1):
        print(f"  Report {i}: ID={report[0]}, Title={report[3][:30]}..., Status={report[14]}, Priority={report[15]}")
else:
    print("  No reports found")

# Show departments table
print("\n🏢 DEPARTMENTS Table:")
cursor.execute("SELECT * FROM departments LIMIT 5")
departments = cursor.fetchall()
if departments:
    for i, dept in enumerate(departments, 1):
        print(f"  Dept {i}: ID={dept[0]}, Name={dept[1]}, Active={dept[5]}")
else:
    print("  No departments found")

# Show basic statistics
print("\n📊 QUICK STATS:")
cursor.execute("SELECT COUNT(*) FROM users WHERE is_admin=1")
admin_count = cursor.fetchone()[0]
print(f"  Admin users: {admin_count}")

cursor.execute("SELECT COUNT(*) FROM users WHERE is_active=1")
active_users = cursor.fetchone()[0]
print(f"  Active users: {active_users}")

cursor.execute("SELECT status, COUNT(*) FROM reports GROUP BY status")
report_stats = cursor.fetchall()
print("  Reports by status:")
for status, count in report_stats:
    print(f"    {status}: {count}")

cursor.execute("SELECT priority, COUNT(*) FROM reports GROUP BY priority")
priority_stats = cursor.fetchall()
print("  Reports by priority:")
for priority, count in priority_stats:
    print(f"    {priority}: {count}")

conn.close()
print("\n✅ Database view complete!")