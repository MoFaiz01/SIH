# 🇮🇳 Lok Drishti - Indian Data Setup

This directory contains scripts to populate your Lok Drishti platform with comprehensive Indian data including realistic users, government departments, and civic issues.

## 📋 Available Scripts

### 1. **Complete Setup (Recommended)**
```bash
python seed_indian_data.py
```
**What it does:**
- ✅ Creates admin user (if not exists)
- 🏛️ Adds Indian municipal corporations and departments
- 👥 Creates sample users from major Indian cities
- 📊 Adds realistic civic reports with Indian-specific categories
- 🗺️ Covers 6 major cities across India

### 2. **Individual Scripts**
```bash
# Add sample reports with diverse Indian cities
python add_sample_reports.py

# Add Indian users with realistic names and locations
python add_indian_users.py

# Add Indian government departments
python add_indian_departments.py
```

## 🏙️ Cities Covered

| City | State | Municipal Corporation | Sample Issues |
|------|-------|----------------------|---------------|
| **Delhi** | Delhi | MCD | Street lights, drainage, metro |
| **Mumbai** | Maharashtra | BMC | Monsoon, slums, railways |
| **Bangalore** | Karnataka | BBMP | Traffic, waste, IT sector |
| **Chennai** | Tamil Nadu | Greater Chennai Corp | Power cuts, coastal, beaches |
| **Kolkata** | West Bengal | KMC | Trams, heritage, potholes |
| **Pune** | Maharashtra | PMC | Auto rickshaws, water shortage |

## 🏛️ Government Departments

### Municipal Corporations
- **MCD** - Municipal Corporation of Delhi
- **BMC** - Brihanmumbai Municipal Corporation  
- **BBMP** - Bruhat Bengaluru Mahanagara Palike
- **Chennai Corporation** - Greater Chennai Corporation
- **KMC** - Kolkata Municipal Corporation
- **PMC** - Pune Municipal Corporation

### Specialized Departments
- **Traffic Police** (Mumbai, Bangalore)
- **TNEB** - Tamil Nadu Electricity Board
- **WBTC** - West Bengal Transport Corporation
- **HMR** - Hyderabad Metro Rail Limited
- **BRTS** - Ahmedabad Bus Rapid Transit System
- **RTO** - Road Transport Office
- **PWD** - Public Works Department
- **PCB** - Pollution Control Board

## 📊 Indian-Specific Report Categories

### Infrastructure & Utilities
- Road Maintenance
- Monsoon Drainage  
- Power Supply
- Water Supply
- Street Lighting
- Public Facilities

### Transportation
- Public Transport
- Traffic Management
- Auto Rickshaw Issues
- Metro/Railway Issues

### Environment & Health
- Waste Management
- Sanitation
- Environmental
- Industrial Pollution
- Noise Pollution
- Public Health

### Urban Development
- Urban Planning
- Slum Development
- Heritage Conservation
- Coastal Management

### Services
- Animal Control
- Market Management
- Emergency Services
- Digital Services
- Tourism Infrastructure

## 👥 Sample Users

The scripts create realistic Indian users with:
- **Authentic names** from different regions
- **Valid Indian phone numbers** (+91 format)
- **Real addresses** from major cities
- **Mix of regular users and staff** members
- **Indian email providers** (gmail.com, rediffmail.com, company domains)

### Sample User Data
| Name | Email | City | Role | Phone |
|------|-------|------|------|-------|
| Priya Sharma | priya.sharma@gmail.com | Mumbai | User | +91 9876543210 |
| Rajesh Patel | rajesh.patel@rediffmail.com | Mumbai | Staff | +91 9876543211 |
| Amit Singh | amit.singh@yahoo.com | Delhi | User | +91 9876543212 |
| Suresh Reddy | suresh.reddy@techmail.com | Bangalore | User | +91 9876543214 |

## 🔑 Login Credentials

### Admin Access
- **Email:** `admin@lokdrishti.com`
- **Password:** `admin123`

### Sample Users
- **Password:** `user123` (for all sample users)
- Use any email from the users list above

## 🚀 Quick Start

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Run the complete setup:**
   ```bash
   python seed_indian_data.py
   ```

3. **Start your application and login with:**
   - Admin: `admin@lokdrishti.com` / `admin123`
   - User: Any sample user email / `user123`

## 📈 Database Statistics

After running the scripts, you'll have:
- **👤 13+ Users** across major Indian cities
- **🏛️ 18+ Departments** including all major municipal corporations
- **📋 15+ Reports** with realistic Indian civic issues
- **📊 25+ Categories** specific to Indian urban challenges

## 🗺️ Map View Features

The seeded data includes accurate GPS coordinates for:
- Real locations in Delhi, Mumbai, Bangalore, Chennai, Kolkata, Pune
- Famous landmarks and areas (CP, Dadar, Silk Board, T.Nagar, Park Street)
- Municipal boundaries and jurisdiction areas

## 🔧 Customization

### Adding More Cities
Edit `seed_indian_data.py` and add data for additional cities like:
- Hyderabad (Telangana)
- Ahmedabad (Gujarat) 
- Jaipur (Rajasthan)
- Kochi (Kerala)
- Indore (Madhya Pradesh)

### Custom Categories
Modify the `INDIAN_REPORT_CATEGORIES` list in `seed_indian_data.py` to add region-specific issues.

### Department Keywords
Update department keywords in the scripts to improve automatic report assignment based on category matching.

## 🆘 Troubleshooting

**Database Connection Issues:**
```bash
# Check if database is running
# Ensure DATABASE_URL is set correctly in your .env file
```

**Import Errors:**
```bash
# Make sure you're in the backend directory
cd backend
python seed_indian_data.py
```

**Permission Issues:**
```bash
# On Unix systems, make scripts executable
chmod +x *.py
```

## 📝 Notes

- All scripts are **idempotent** - safe to run multiple times
- Existing data won't be duplicated
- Scripts will skip creating records that already exist
- GPS coordinates are accurate for real Indian locations
- Phone numbers and addresses follow Indian formats
- Department contact information is realistic but not actual government contacts

## 🎯 Next Steps

After seeding the data:
1. **Test the Map View** - See reports plotted across Indian cities
2. **Test Department Assignment** - Create reports and see auto-assignment 
3. **Test User Management** - Login with different user roles
4. **Customize Categories** - Add more region-specific issues
5. **Add More Cities** - Expand to other Indian metropolitan areas

---

**🚀 Your Lok Drishti platform is now ready with comprehensive Indian civic data!**