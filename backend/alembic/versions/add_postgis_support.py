"""Add PostGIS support and enhance Report model

Revision ID: add_postgis_support
Revises: bdf0d2093762
Create Date: 2025-09-13 16:35:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
from geoalchemy2 import Geography

# revision identifiers, used by Alembic.
revision = 'add_postgis_support'
down_revision = 'bdf0d2093762'
branch_labels = None
depends_on = None


def upgrade():
    # Enable PostGIS extension (PostgreSQL only)
    try:
        op.execute('CREATE EXTENSION IF NOT EXISTS postgis')
        op.execute('CREATE EXTENSION IF NOT EXISTS postgis_topology')
    except Exception as e:
        print(f"PostGIS extension creation failed (might be SQLite): {e}")
    
    # Add new columns to reports table
    try:
        # Geography column for spatial queries
        op.add_column('reports', sa.Column('location', Geography(geometry_type='POINT', srid=4326), nullable=True))
        
        # Additional location fields
        op.add_column('reports', sa.Column('city', sa.String(), nullable=True))
        op.add_column('reports', sa.Column('district', sa.String(), nullable=True))
        op.add_column('reports', sa.Column('pincode', sa.String(), nullable=True))
        
        # Admin and assignment fields
        op.add_column('reports', sa.Column('assigned_to', sa.Integer(), nullable=True))
        op.create_foreign_key('fk_reports_assigned_to', 'reports', 'users', ['assigned_to'], ['id'])
        
        # Analytics and spam detection fields
        op.add_column('reports', sa.Column('view_count', sa.Integer(), nullable=True, default=0))
        op.add_column('reports', sa.Column('upvotes', sa.Integer(), nullable=True, default=0))
        op.add_column('reports', sa.Column('downvotes', sa.Integer(), nullable=True, default=0))
        op.add_column('reports', sa.Column('is_verified', sa.Boolean(), nullable=True, default=False))
        op.add_column('reports', sa.Column('is_spam', sa.Boolean(), nullable=True, default=False))
        op.add_column('reports', sa.Column('spam_score', sa.Float(), nullable=True, default=0.0))
        op.add_column('reports', sa.Column('duplicate_of', sa.Integer(), nullable=True))
        op.create_foreign_key('fk_reports_duplicate_of', 'reports', 'reports', ['duplicate_of'], ['id'])
        
        # Additional media fields
        op.add_column('reports', sa.Column('voice_note_path', sa.String(), nullable=True))
        op.add_column('reports', sa.Column('additional_images', sa.Text(), nullable=True))
        
        # Create spatial index on location column (PostgreSQL only)
        if op.get_bind().dialect.name == 'postgresql':
            op.execute("CREATE INDEX idx_reports_location ON reports USING GIST (location)")
            
        # Create indexes for performance
        op.create_index('idx_reports_category_status', 'reports', ['category', 'status'])
        op.create_index('idx_reports_created_at', 'reports', ['created_at'])
        op.create_index('idx_reports_lat_lng', 'reports', ['latitude', 'longitude'])
        op.create_index('idx_reports_spam_score', 'reports', ['spam_score'])
        op.create_index('idx_reports_is_spam', 'reports', ['is_spam'])
        
    except Exception as e:
        print(f"Column addition failed (might already exist): {e}")
    
    # Function to update location geography from lat/lng
    if op.get_bind().dialect.name == 'postgresql':
        op.execute("""
            CREATE OR REPLACE FUNCTION update_report_location()
            RETURNS TRIGGER AS $$
            BEGIN
                IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
                    NEW.location = ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326);
                END IF;
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql;
        """)
        
        op.execute("""
            CREATE TRIGGER trigger_update_report_location
            BEFORE INSERT OR UPDATE ON reports
            FOR EACH ROW EXECUTE FUNCTION update_report_location();
        """)


def downgrade():
    # Remove trigger and function
    if op.get_bind().dialect.name == 'postgresql':
        op.execute("DROP TRIGGER IF EXISTS trigger_update_report_location ON reports")
        op.execute("DROP FUNCTION IF EXISTS update_report_location()")
    
    # Drop indexes
    op.drop_index('idx_reports_is_spam', 'reports')
    op.drop_index('idx_reports_spam_score', 'reports')
    op.drop_index('idx_reports_lat_lng', 'reports')
    op.drop_index('idx_reports_created_at', 'reports')
    op.drop_index('idx_reports_category_status', 'reports')
    
    if op.get_bind().dialect.name == 'postgresql':
        op.execute("DROP INDEX IF EXISTS idx_reports_location")
    
    # Drop foreign keys
    op.drop_constraint('fk_reports_duplicate_of', 'reports', type_='foreignkey')
    op.drop_constraint('fk_reports_assigned_to', 'reports', type_='foreignkey')
    
    # Drop columns
    op.drop_column('reports', 'additional_images')
    op.drop_column('reports', 'voice_note_path')
    op.drop_column('reports', 'duplicate_of')
    op.drop_column('reports', 'spam_score')
    op.drop_column('reports', 'is_spam')
    op.drop_column('reports', 'is_verified')
    op.drop_column('reports', 'downvotes')
    op.drop_column('reports', 'upvotes')
    op.drop_column('reports', 'view_count')
    op.drop_column('reports', 'assigned_to')
    op.drop_column('reports', 'pincode')
    op.drop_column('reports', 'district')
    op.drop_column('reports', 'city')
    op.drop_column('reports', 'location')