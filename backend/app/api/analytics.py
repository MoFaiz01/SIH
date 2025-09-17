from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional

from ..core.database import get_db
from ..services.auth import get_current_admin_user
from ..services.analytics import create_analytics_service
from ..models import User

router = APIRouter()


@router.get("/dashboard")
async def get_dashboard_analytics(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get comprehensive dashboard analytics data"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_comprehensive_dashboard_data(days)


@router.get("/reports/by-category")
async def get_reports_by_category(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get report statistics by category"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_reports_by_category(days)


@router.get("/reports/by-status")
async def get_reports_by_status(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get report statistics by status"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_reports_by_status(days)


@router.get("/reports/timeline")
async def get_reports_timeline(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get reports timeline data"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_reports_timeline(days)


@router.get("/performance/response-times")
async def get_response_times(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get average response time analytics"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_response_time_analytics()


@router.get("/performance/departments")
async def get_department_performance(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get department performance metrics"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_department_performance()


@router.get("/geographic/heatmap")
async def get_geographic_heatmap(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get geographic heatmap data"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_geographic_heatmap(days)


@router.get("/geographic/category/{category}")
async def get_category_heatmap(
    category: str,
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get heatmap data for specific category"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_category_heatmap(category, days)


@router.get("/users/engagement")
async def get_user_engagement(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get user engagement metrics"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_user_engagement_metrics()


@router.get("/reports/priority-distribution")
async def get_priority_distribution(
    days: int = Query(30, description="Number of days to analyze"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Get report priority distribution"""
    analytics_service = create_analytics_service(db)
    return analytics_service.get_priority_distribution(days)


@router.get("/export/csv")
async def export_analytics_csv(
    days: int = Query(30, description="Number of days to analyze"),
    report_type: str = Query("summary", description="Type of report to export"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_admin_user)
):
    """Export analytics data as CSV"""
    from fastapi.responses import StreamingResponse
    import pandas as pd
    import io
    
    analytics_service = create_analytics_service(db)
    
    if report_type == "category":
        data = analytics_service.get_reports_by_category(days)
        df = pd.DataFrame(data['data'])
    elif report_type == "status":
        data = analytics_service.get_reports_by_status(days)
        df = pd.DataFrame(data['data'])
    elif report_type == "department":
        data = analytics_service.get_department_performance()
        df = pd.DataFrame(data['departments'])
    else:
        # Summary report
        data = analytics_service.get_comprehensive_dashboard_data(days)
        df = pd.DataFrame([data['summary']])
    
    # Create CSV in memory
    output = io.StringIO()
    df.to_csv(output, index=False)
    output.seek(0)
    
    return StreamingResponse(
        io.BytesIO(output.getvalue().encode()),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=samadhan_analytics_{report_type}_{days}days.csv"}
    )
