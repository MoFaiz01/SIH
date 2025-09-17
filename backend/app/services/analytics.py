from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from typing import Dict, List, Any, Optional
from datetime import datetime, timedelta
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px
from plotly.utils import PlotlyJSONEncoder
import json

from ..models import Report, User, Department
from ..models.report import ReportStatus
from geoalchemy2.functions import ST_X, ST_Y


class AnalyticsService:
    """Service for generating analytics and insights from reports data"""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_reports_by_category(self, days: int = 30) -> Dict[str, Any]:
        """Get report count by category for the last N days"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            Report.category,
            func.count(Report.id).label('count')
        ).filter(
            Report.created_at >= since_date
        ).group_by(Report.category).order_by(func.count(Report.id).desc())
        
        results = query.all()
        
        categories = [r.category for r in results]
        counts = [r.count for r in results]
        
        # Create Plotly chart
        fig = go.Figure(data=[go.Bar(x=categories, y=counts)])
        fig.update_layout(
            title=f'Reports by Category (Last {days} days)',
            xaxis_title='Category',
            yaxis_title='Number of Reports'
        )
        
        return {
            'data': [{'category': r.category, 'count': r.count} for r in results],
            'chart': json.dumps(fig, cls=PlotlyJSONEncoder),
            'total': sum(counts)
        }
    
    def get_reports_by_status(self, days: int = 30) -> Dict[str, Any]:
        """Get report count by status"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            Report.status,
            func.count(Report.id).label('count')
        ).filter(
            Report.created_at >= since_date
        ).group_by(Report.status)
        
        results = query.all()
        
        statuses = [r.status.value for r in results]
        counts = [r.count for r in results]
        
        # Create pie chart
        fig = go.Figure(data=[go.Pie(labels=statuses, values=counts)])
        fig.update_layout(title=f'Reports by Status (Last {days} days)')
        
        return {
            'data': [{'status': r.status.value, 'count': r.count} for r in results],
            'chart': json.dumps(fig, cls=PlotlyJSONEncoder),
            'total': sum(counts)
        }
    
    def get_reports_timeline(self, days: int = 30) -> Dict[str, Any]:
        """Get reports timeline for the last N days"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            func.date(Report.created_at).label('date'),
            func.count(Report.id).label('count')
        ).filter(
            Report.created_at >= since_date
        ).group_by(func.date(Report.created_at)).order_by('date')
        
        results = query.all()
        
        dates = [r.date.strftime('%Y-%m-%d') for r in results]
        counts = [r.count for r in results]
        
        # Create line chart
        fig = go.Figure(data=[go.Scatter(x=dates, y=counts, mode='lines+markers')])
        fig.update_layout(
            title=f'Reports Timeline (Last {days} days)',
            xaxis_title='Date',
            yaxis_title='Number of Reports'
        )
        
        return {
            'data': [{'date': d, 'count': c} for d, c in zip(dates, counts)],
            'chart': json.dumps(fig, cls=PlotlyJSONEncoder)
        }
    
    def get_response_time_analytics(self) -> Dict[str, Any]:
        """Calculate average response times by status"""
        # Average time to acknowledgment
        ack_query = self.db.query(
            func.avg(
                func.extract('epoch', Report.acknowledged_at - Report.created_at) / 3600
            ).label('avg_hours')
        ).filter(
            Report.acknowledged_at.isnot(None)
        )
        
        # Average time to resolution
        res_query = self.db.query(
            func.avg(
                func.extract('epoch', Report.resolved_at - Report.created_at) / 3600
            ).label('avg_hours')
        ).filter(
            Report.resolved_at.isnot(None)
        )
        
        avg_ack_time = ack_query.first().avg_hours or 0
        avg_res_time = res_query.first().avg_hours or 0
        
        return {
            'average_acknowledgment_hours': round(avg_ack_time, 2),
            'average_resolution_hours': round(avg_res_time, 2)
        }
    
    def get_department_performance(self) -> Dict[str, Any]:
        """Get performance metrics by department"""
        query = self.db.query(
            Department.name,
            func.count(Report.id).label('total_reports'),
            func.count(
                func.nullif(Report.status != ReportStatus.RESOLVED, False)
            ).label('resolved_count'),
            func.avg(
                func.extract('epoch', Report.resolved_at - Report.created_at) / 3600
            ).label('avg_resolution_hours')
        ).join(Report).group_by(Department.id, Department.name)
        
        results = query.all()
        
        departments = []
        for r in results:
            resolution_rate = (r.resolved_count / r.total_reports * 100) if r.total_reports > 0 else 0
            departments.append({
                'department': r.name,
                'total_reports': r.total_reports,
                'resolved_count': r.resolved_count or 0,
                'resolution_rate': round(resolution_rate, 2),
                'avg_resolution_hours': round(r.avg_resolution_hours or 0, 2)
            })
        
        return {'departments': departments}
    
    def get_geographic_heatmap(self, days: int = 30) -> Dict[str, Any]:
        """Get geographic distribution of reports for heatmap"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            Report.latitude,
            Report.longitude,
            Report.category,
            Report.status,
            Report.created_at
        ).filter(
            Report.created_at >= since_date,
            Report.latitude.isnot(None),
            Report.longitude.isnot(None)
        )
        
        results = query.all()
        
        heatmap_data = []
        for r in results:
            heatmap_data.append({
                'lat': r.latitude,
                'lng': r.longitude,
                'category': r.category,
                'status': r.status.value,
                'date': r.created_at.isoformat()
            })
        
        return {
            'heatmap_data': heatmap_data,
            'total_points': len(heatmap_data)
        }
    
    def get_category_heatmap(self, category: str, days: int = 30) -> Dict[str, Any]:
        """Get heatmap data for specific category"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            Report.latitude,
            Report.longitude,
            Report.priority,
            Report.status,
            Report.created_at
        ).filter(
            Report.created_at >= since_date,
            Report.category == category,
            Report.latitude.isnot(None),
            Report.longitude.isnot(None)
        )
        
        results = query.all()
        
        return {
            'category': category,
            'points': [{
                'lat': r.latitude,
                'lng': r.longitude,
                'priority': r.priority.value,
                'status': r.status.value,
                'date': r.created_at.isoformat()
            } for r in results],
            'count': len(results)
        }
    
    def get_user_engagement_metrics(self) -> Dict[str, Any]:
        """Get user engagement metrics"""
        # Total users who have submitted reports
        active_users = self.db.query(func.count(func.distinct(Report.user_id))).scalar()
        
        # Total registered users
        total_users = self.db.query(func.count(User.id)).scalar()
        
        # Top reporting users
        top_users_query = self.db.query(
            User.full_name,
            func.count(Report.id).label('report_count')
        ).join(Report).group_by(User.id, User.full_name).order_by(
            func.count(Report.id).desc()
        ).limit(10)
        
        top_users = top_users_query.all()
        
        engagement_rate = (active_users / total_users * 100) if total_users > 0 else 0
        
        return {
            'total_users': total_users,
            'active_users': active_users,
            'engagement_rate': round(engagement_rate, 2),
            'top_users': [
                {'name': u.full_name, 'reports': u.report_count} 
                for u in top_users
            ]
        }
    
    def get_priority_distribution(self, days: int = 30) -> Dict[str, Any]:
        """Get distribution of reports by priority"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        query = self.db.query(
            Report.priority,
            func.count(Report.id).label('count')
        ).filter(
            Report.created_at >= since_date
        ).group_by(Report.priority)
        
        results = query.all()
        
        return {
            'priority_distribution': [
                {'priority': r.priority.value, 'count': r.count} 
                for r in results
            ]
        }
    
    def get_comprehensive_dashboard_data(self, days: int = 30) -> Dict[str, Any]:
        """Get all analytics data for dashboard"""
        return {
            'summary': {
                'total_reports': self.db.query(func.count(Report.id)).scalar(),
                'pending_reports': self.db.query(func.count(Report.id)).filter(
                    Report.status.in_([ReportStatus.SUBMITTED, ReportStatus.ACKNOWLEDGED])
                ).scalar(),
                'resolved_reports': self.db.query(func.count(Report.id)).filter(
                    Report.status == ReportStatus.RESOLVED
                ).scalar(),
                'in_progress_reports': self.db.query(func.count(Report.id)).filter(
                    Report.status == ReportStatus.IN_PROGRESS
                ).scalar(),
            },
            'categories': self.get_reports_by_category(days),
            'status': self.get_reports_by_status(days),
            'timeline': self.get_reports_timeline(days),
            'response_times': self.get_response_time_analytics(),
            'department_performance': self.get_department_performance(),
            'geographic_data': self.get_geographic_heatmap(days),
            'user_engagement': self.get_user_engagement_metrics(),
            'priority_distribution': self.get_priority_distribution(days)
        }


def create_analytics_service(db: Session) -> AnalyticsService:
    """Factory function to create analytics service"""
    return AnalyticsService(db)
