#!/usr/bin/env python3
"""
Simple database viewer for Lok Drishti SQLite database
"""
import sqlite3
import sys
import json
from datetime import datetime

def view_database(db_path):
    """View database contents"""
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        print(f"📊 Lok Drishti Database Viewer")
        print(f"Database: {db_path}")
        print("=" * 50)
        
        # Get all tables
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = cursor.fetchall()
        
        print(f"\n🗂️  Tables in database:")
        for table in tables:
            table_name = table[0]
            cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
            count = cursor.fetchone()[0]
            print(f"   - {table_name}: {count} records")
        
        print("\n" + "=" * 50)
        
        # View each table content
        for table in tables:
            table_name = table[0]
            print(f"\n📋 Table: {table_name}")
            print("-" * 30)
            
            # Get column info
            cursor.execute(f"PRAGMA table_info({table_name})")
            columns = cursor.fetchall()
            column_names = [col[1] for col in columns]
            print(f"Columns: {', '.join(column_names)}")
            
            # Get sample data
            cursor.execute(f"SELECT * FROM {table_name} LIMIT 5")
            rows = cursor.fetchall()
            
            if rows:
                print(f"\nSample data (first 5 rows):")
                for i, row in enumerate(rows, 1):
                    print(f"  Row {i}:")
                    for col_name, value in zip(column_names, row):
                        # Truncate long values
                        if isinstance(value, str) and len(value) > 50:
                            value = value[:47] + "..."
                        print(f"    {col_name}: {value}")
                    print()
            else:
                print("  No data in this table.")
        
        conn.close()
        
    except Exception as e:
        print(f"Error viewing database: {e}")

def interactive_query(db_path):
    """Interactive SQL query mode"""
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    print(f"\n🔍 Interactive Query Mode (type 'exit' to quit)")
    print("Example queries:")
    print("  SELECT * FROM users;")
    print("  SELECT * FROM reports;")
    print("  SELECT COUNT(*) FROM reports WHERE status='pending';")
    
    while True:
        try:
            query = input("\nSQL> ").strip()
            if query.lower() in ['exit', 'quit', 'q']:
                break
            
            if not query:
                continue
                
            cursor.execute(query)
            
            if query.lower().startswith('select'):
                results = cursor.fetchall()
                if results:
                    # Get column names
                    column_names = [description[0] for description in cursor.description]
                    print(f"\nColumns: {', '.join(column_names)}")
                    print("-" * 50)
                    for row in results:
                        for col_name, value in zip(column_names, row):
                            print(f"{col_name}: {value}")
                        print()
                else:
                    print("No results found.")
            else:
                conn.commit()
                print(f"Query executed successfully. Affected rows: {cursor.rowcount}")
                
        except Exception as e:
            print(f"Error executing query: {e}")
    
    conn.close()

if __name__ == "__main__":
    db_files = ['lokdrishti_dev.db', 'samadhan_dev.db']
    
    print("Available database files:")
    for i, db_file in enumerate(db_files, 1):
        try:
            conn = sqlite3.connect(db_file)
            conn.close()
            print(f"{i}. {db_file} ✓")
        except:
            print(f"{i}. {db_file} ✗ (not accessible)")
    
    choice = input(f"\nSelect database (1-{len(db_files)}) or Enter for lokdrishti_dev.db: ").strip()
    
    if choice == "1":
        db_path = db_files[0]
    elif choice == "2":
        db_path = db_files[1]
    else:
        db_path = "lokdrishti_dev.db"
    
    view_database(db_path)
    
    # Ask if user wants interactive mode
    interactive = input("\nWould you like to run interactive queries? (y/n): ").strip().lower()
    if interactive in ['y', 'yes']:
        interactive_query(db_path)