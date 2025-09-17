from typing import Dict, List, Tuple, Optional
from sqlalchemy.orm import Session
from sqlalchemy import func, and_, or_
from datetime import datetime, timedelta
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

from ..models import Report, User
from ..core.database import get_db


class SpamDetectionService:
    """Service for detecting spam and duplicate reports"""
    
    def __init__(self):
        self.spam_keywords = [
            'fake', 'scam', 'fraud', 'spam', 'test', 'testing',
            'promotion', 'advertisement', 'click here', 'buy now',
            'urgent', 'limited time', 'act now'
        ]
        
        self.profanity_words = [
            # Add your profanity filter words here
            'badword1', 'badword2'  # placeholder
        ]
        
        # Initialize TF-IDF vectorizer for similarity detection
        self.vectorizer = TfidfVectorizer(
            stop_words='english',
            ngram_range=(1, 2),
            max_features=1000
        )
    
    def calculate_spam_score(self, title: str, description: str, user_history: dict = None) -> float:
        """Calculate spam score for a report (0.0 to 1.0, higher = more likely spam)"""
        score = 0.0
        
        # Text-based indicators
        text_content = f"{title} {description}".lower()
        
        # Check for spam keywords
        keyword_matches = sum(1 for keyword in self.spam_keywords if keyword in text_content)
        score += min(keyword_matches * 0.1, 0.3)  # Cap at 0.3
        
        # Check for excessive capitalization
        if len([c for c in title if c.isupper()]) / len(title) > 0.5:
            score += 0.2
            
        # Check for excessive punctuation
        punct_ratio = len([c for c in text_content if c in '!?.,']) / len(text_content)
        if punct_ratio > 0.1:
            score += 0.15
        
        # Check for repeated characters
        if re.search(r'(.)\1{3,}', text_content):
            score += 0.1
        
        # Check for profanity
        profanity_matches = sum(1 for word in self.profanity_words if word in text_content)
        score += min(profanity_matches * 0.15, 0.3)
        
        # User behavior indicators
        if user_history:
            # High frequency of reports in short time
            if user_history.get('reports_last_hour', 0) > 3:
                score += 0.3
                
            # Very similar reports recently
            if user_history.get('similar_reports_count', 0) > 2:
                score += 0.2
        
        # Length indicators (too short might be spam)
        if len(description.strip()) < 10:
            score += 0.1
            
        return min(score, 1.0)  # Cap at 1.0
    
    def detect_duplicates(self, db: Session, title: str, description: str, 
                         latitude: float, longitude: float, 
                         category: str, user_id: int) -> List[Dict]:
        """Detect potential duplicate reports"""
        # Look for reports in the same area (within ~100m radius)
        lat_tolerance = 0.001  # roughly 100 meters
        lng_tolerance = 0.001
        
        # Time window for duplicate detection (last 30 days)
        since_date = datetime.utcnow() - timedelta(days=30)
        
        # Find nearby reports
        nearby_reports = db.query(Report).filter(
            and_(
                Report.latitude.between(latitude - lat_tolerance, latitude + lat_tolerance),
                Report.longitude.between(longitude - lng_tolerance, longitude + lng_tolerance),
                Report.category == category,
                Report.created_at >= since_date,
                Report.user_id != user_id,  # Exclude user's own reports
                Report.is_spam == False
            )
        ).all()
        
        if not nearby_reports:
            return []
        
        # Prepare text for similarity comparison
        new_text = f"{title} {description}".lower()
        existing_texts = [f"{r.title} {r.description}".lower() for r in nearby_reports]
        all_texts = [new_text] + existing_texts
        
        try:
            # Calculate TF-IDF similarity
            tfidf_matrix = self.vectorizer.fit_transform(all_texts)
            similarity_scores = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
            
            # Find reports with high similarity (threshold: 0.7)
            duplicates = []
            for i, score in enumerate(similarity_scores):
                if score > 0.7:  # 70% similarity threshold
                    report = nearby_reports[i]
                    duplicates.append({
                        'report_id': report.id,
                        'title': report.title,
                        'similarity_score': float(score),
                        'created_at': report.created_at.isoformat(),
                        'status': report.status.value,
                        'distance_km': self._calculate_distance(
                            latitude, longitude, report.latitude, report.longitude
                        )
                    })
            
            # Sort by similarity score (descending)
            duplicates.sort(key=lambda x: x['similarity_score'], reverse=True)
            return duplicates
            
        except Exception as e:
            print(f"Error in duplicate detection: {e}")
            return []
    
    def _calculate_distance(self, lat1: float, lng1: float, lat2: float, lng2: float) -> float:
        """Calculate approximate distance between two coordinates in kilometers"""
        # Simple approximation for small distances
        lat_diff = lat2 - lat1
        lng_diff = lng2 - lng1
        
        # Convert to approximate kilometers (rough calculation)
        lat_km = lat_diff * 111.0  # 1 degree ≈ 111 km
        lng_km = lng_diff * 111.0 * np.cos(np.radians((lat1 + lat2) / 2))
        
        return np.sqrt(lat_km**2 + lng_km**2)
    
    def get_user_behavior_history(self, db: Session, user_id: int) -> Dict:
        """Get user behavior history for spam detection"""
        now = datetime.utcnow()
        hour_ago = now - timedelta(hours=1)
        day_ago = now - timedelta(days=1)
        week_ago = now - timedelta(days=7)
        
        # Count reports in different time windows
        reports_last_hour = db.query(func.count(Report.id)).filter(
            and_(Report.user_id == user_id, Report.created_at >= hour_ago)
        ).scalar()
        
        reports_last_day = db.query(func.count(Report.id)).filter(
            and_(Report.user_id == user_id, Report.created_at >= day_ago)
        ).scalar()
        
        reports_last_week = db.query(func.count(Report.id)).filter(
            and_(Report.user_id == user_id, Report.created_at >= week_ago)
        ).scalar()
        
        # Count spam reports by this user
        spam_reports = db.query(func.count(Report.id)).filter(
            and_(Report.user_id == user_id, Report.is_spam == True)
        ).scalar()
        
        return {
            'reports_last_hour': reports_last_hour,
            'reports_last_day': reports_last_day,
            'reports_last_week': reports_last_week,
            'spam_reports': spam_reports
        }
    
    def analyze_report(self, db: Session, title: str, description: str,
                      latitude: float, longitude: float, category: str,
                      user_id: int) -> Dict:
        """Comprehensive analysis of a report for spam and duplicates"""
        
        # Get user behavior history
        user_history = self.get_user_behavior_history(db, user_id)
        
        # Calculate spam score
        spam_score = self.calculate_spam_score(title, description, user_history)
        
        # Detect potential duplicates
        duplicates = self.detect_duplicates(
            db, title, description, latitude, longitude, category, user_id
        )
        
        # Determine if report should be flagged
        is_spam = spam_score > 0.7  # 70% spam threshold
        is_suspicious = spam_score > 0.5 or len(duplicates) > 0
        
        return {
            'spam_score': spam_score,
            'is_spam': is_spam,
            'is_suspicious': is_suspicious,
            'duplicates': duplicates,
            'user_history': user_history,
            'recommendation': self._get_recommendation(spam_score, duplicates, user_history)
        }
    
    def _get_recommendation(self, spam_score: float, duplicates: List, user_history: Dict) -> str:
        """Get recommendation for handling the report"""
        if spam_score > 0.8:
            return "REJECT - High spam probability"
        elif spam_score > 0.6:
            return "REVIEW - Moderate spam indicators"
        elif len(duplicates) > 0:
            return f"REVIEW - {len(duplicates)} potential duplicate(s) found"
        elif user_history['reports_last_hour'] > 5:
            return "REVIEW - High frequency user activity"
        elif spam_score > 0.3:
            return "MONITOR - Some spam indicators present"
        else:
            return "ACCEPT - No significant issues detected"
    
    def update_report_after_analysis(self, db: Session, report_id: int, analysis: Dict):
        """Update report with spam detection results"""
        report = db.query(Report).filter(Report.id == report_id).first()
        if report:
            report.spam_score = analysis['spam_score']
            report.is_spam = analysis['is_spam']
            
            # Mark as duplicate if found
            if analysis['duplicates']:
                highest_similarity = analysis['duplicates'][0]
                report.duplicate_of = highest_similarity['report_id']
            
            db.commit()
    
    def get_spam_statistics(self, db: Session, days: int = 30) -> Dict:
        """Get spam detection statistics"""
        since_date = datetime.utcnow() - timedelta(days=days)
        
        total_reports = db.query(func.count(Report.id)).filter(
            Report.created_at >= since_date
        ).scalar()
        
        spam_reports = db.query(func.count(Report.id)).filter(
            and_(Report.created_at >= since_date, Report.is_spam == True)
        ).scalar()
        
        suspicious_reports = db.query(func.count(Report.id)).filter(
            and_(Report.created_at >= since_date, Report.spam_score > 0.5)
        ).scalar()
        
        duplicate_reports = db.query(func.count(Report.id)).filter(
            and_(Report.created_at >= since_date, Report.duplicate_of.isnot(None))
        ).scalar()
        
        return {
            'total_reports': total_reports,
            'spam_reports': spam_reports,
            'suspicious_reports': suspicious_reports,
            'duplicate_reports': duplicate_reports,
            'spam_rate': (spam_reports / total_reports * 100) if total_reports > 0 else 0,
            'duplicate_rate': (duplicate_reports / total_reports * 100) if total_reports > 0 else 0
        }


def create_spam_detection_service() -> SpamDetectionService:
    """Create spam detection service instance"""
    return SpamDetectionService()
