#!/usr/bin/env python3
"""
DailySync Backend API Test Suite
Tests all backend endpoints for the DailySync Journal application
"""

import requests
import json
import uuid
from datetime import datetime, timezone
import base64
import sys

# Backend URL from environment
BACKEND_URL = "https://offline-journal-1.preview.emergentagent.com/api"

class DailySyncAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.test_activities = []
        self.failed_tests = []
        self.passed_tests = []
        
    def log_result(self, test_name, success, message=""):
        """Log test results"""
        if success:
            self.passed_tests.append(test_name)
            print(f"✅ {test_name}: PASSED {message}")
        else:
            self.failed_tests.append(test_name)
            print(f"❌ {test_name}: FAILED {message}")
    
    def generate_test_activity(self, activity_id=None):
        """Generate a test activity with realistic data"""
        if not activity_id:
            activity_id = f"activity_{uuid.uuid4().hex[:8]}"
        
        # Create a simple base64 encoded test image (1x1 pixel PNG)
        test_image_b64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="
        
        return {
            "id": activity_id,
            "title": f"Morning Workout Session",
            "description": f"Had a great 30-minute workout session focusing on cardio and strength training. Feeling energized for the day ahead!",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "imageBase64": test_image_b64,
            "isSynced": False
        }
    
    def test_health_check(self):
        """Test GET /api/ - Health check endpoint"""
        try:
            response = requests.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                expected = {"message": "DailySync API is running", "version": "1.0.0"}
                if data == expected:
                    self.log_result("Health Check", True, f"Response: {data}")
                    return True
                else:
                    self.log_result("Health Check", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_result("Health Check", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Health Check", False, f"Exception: {str(e)}")
            return False
    
    def test_create_activity(self):
        """Test POST /api/activities - Create a new activity"""
        try:
            activity = self.generate_test_activity()
            response = requests.post(f"{self.base_url}/activities", json=activity)
            
            if response.status_code == 200:
                data = response.json()
                # Verify all required fields are present
                required_fields = ["id", "title", "description", "timestamp", "createdAt", "updatedAt"]
                missing_fields = [field for field in required_fields if field not in data]
                
                if not missing_fields and data["id"] == activity["id"]:
                    self.test_activities.append(activity["id"])
                    self.log_result("Create Activity", True, f"Created activity: {activity['id']}")
                    return True
                else:
                    self.log_result("Create Activity", False, f"Missing fields: {missing_fields} or ID mismatch")
                    return False
            else:
                self.log_result("Create Activity", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Create Activity", False, f"Exception: {str(e)}")
            return False
    
    def test_get_all_activities(self):
        """Test GET /api/activities - Get all activities"""
        try:
            response = requests.get(f"{self.base_url}/activities")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get All Activities", True, f"Retrieved {len(data)} activities")
                    return True
                else:
                    self.log_result("Get All Activities", False, f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_result("Get All Activities", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Get All Activities", False, f"Exception: {str(e)}")
            return False
    
    def test_get_single_activity(self):
        """Test GET /api/activities/{id} - Get single activity"""
        if not self.test_activities:
            self.log_result("Get Single Activity", False, "No test activities available")
            return False
        
        try:
            activity_id = self.test_activities[0]
            response = requests.get(f"{self.base_url}/activities/{activity_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data["id"] == activity_id:
                    self.log_result("Get Single Activity", True, f"Retrieved activity: {activity_id}")
                    return True
                else:
                    self.log_result("Get Single Activity", False, f"ID mismatch: expected {activity_id}, got {data.get('id')}")
                    return False
            else:
                self.log_result("Get Single Activity", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Get Single Activity", False, f"Exception: {str(e)}")
            return False
    
    def test_get_nonexistent_activity(self):
        """Test GET /api/activities/{id} - 404 for non-existent ID"""
        try:
            fake_id = "nonexistent_activity_123"
            response = requests.get(f"{self.base_url}/activities/{fake_id}")
            
            if response.status_code == 404:
                self.log_result("Get Nonexistent Activity (404)", True, "Correctly returned 404")
                return True
            else:
                self.log_result("Get Nonexistent Activity (404)", False, f"Expected 404, got: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Get Nonexistent Activity (404)", False, f"Exception: {str(e)}")
            return False
    
    def test_update_activity(self):
        """Test PUT /api/activities/{id} - Update activity"""
        if not self.test_activities:
            self.log_result("Update Activity", False, "No test activities available")
            return False
        
        try:
            activity_id = self.test_activities[0]
            update_data = {
                "title": "Updated Morning Workout",
                "description": "Updated description: Extended workout session with yoga and meditation"
            }
            
            response = requests.put(f"{self.base_url}/activities/{activity_id}", json=update_data)
            
            if response.status_code == 200:
                data = response.json()
                if data["title"] == update_data["title"] and data["description"] == update_data["description"]:
                    self.log_result("Update Activity", True, f"Updated activity: {activity_id}")
                    return True
                else:
                    self.log_result("Update Activity", False, f"Update not reflected in response")
                    return False
            else:
                self.log_result("Update Activity", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Update Activity", False, f"Exception: {str(e)}")
            return False
    
    def test_update_nonexistent_activity(self):
        """Test PUT /api/activities/{id} - 404 for non-existent ID"""
        try:
            fake_id = "nonexistent_activity_456"
            update_data = {"title": "This should fail"}
            
            response = requests.put(f"{self.base_url}/activities/{fake_id}", json=update_data)
            
            if response.status_code == 404:
                self.log_result("Update Nonexistent Activity (404)", True, "Correctly returned 404")
                return True
            else:
                self.log_result("Update Nonexistent Activity (404)", False, f"Expected 404, got: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Update Nonexistent Activity (404)", False, f"Exception: {str(e)}")
            return False
    
    def test_sync_activities(self):
        """Test POST /api/sync - Sync multiple activities"""
        try:
            sync_activities = [
                self.generate_test_activity("sync_test_1"),
                self.generate_test_activity("sync_test_2")
            ]
            
            sync_request = {"activities": sync_activities}
            response = requests.post(f"{self.base_url}/sync", json=sync_request)
            
            if response.status_code == 200:
                data = response.json()
                expected_fields = ["synced", "failed", "message"]
                if all(field in data for field in expected_fields) and data["synced"] == 2 and data["failed"] == 0:
                    # Add synced activities to test list for cleanup
                    self.test_activities.extend([act["id"] for act in sync_activities])
                    self.log_result("Sync Activities", True, f"Synced: {data['synced']}, Failed: {data['failed']}")
                    return True
                else:
                    self.log_result("Sync Activities", False, f"Unexpected sync response: {data}")
                    return False
            else:
                self.log_result("Sync Activities", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Sync Activities", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_activity(self):
        """Test DELETE /api/activities/{id} - Delete activity"""
        if not self.test_activities:
            self.log_result("Delete Activity", False, "No test activities available")
            return False
        
        try:
            activity_id = self.test_activities[0]
            response = requests.delete(f"{self.base_url}/activities/{activity_id}")
            
            if response.status_code == 200:
                data = response.json()
                if "message" in data and data.get("id") == activity_id:
                    self.test_activities.remove(activity_id)
                    self.log_result("Delete Activity", True, f"Deleted activity: {activity_id}")
                    return True
                else:
                    self.log_result("Delete Activity", False, f"Unexpected delete response: {data}")
                    return False
            else:
                self.log_result("Delete Activity", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Delete Activity", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_nonexistent_activity(self):
        """Test DELETE /api/activities/{id} - 404 for non-existent ID"""
        try:
            fake_id = "nonexistent_activity_789"
            response = requests.delete(f"{self.base_url}/activities/{fake_id}")
            
            if response.status_code == 404:
                self.log_result("Delete Nonexistent Activity (404)", True, "Correctly returned 404")
                return True
            else:
                self.log_result("Delete Nonexistent Activity (404)", False, f"Expected 404, got: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Delete Nonexistent Activity (404)", False, f"Exception: {str(e)}")
            return False
    
    def cleanup_test_activities(self):
        """Clean up any remaining test activities"""
        print("\n🧹 Cleaning up test activities...")
        for activity_id in self.test_activities[:]:
            try:
                response = requests.delete(f"{self.base_url}/activities/{activity_id}")
                if response.status_code == 200:
                    print(f"   Cleaned up: {activity_id}")
                    self.test_activities.remove(activity_id)
            except Exception as e:
                print(f"   Failed to cleanup {activity_id}: {str(e)}")
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting DailySync Backend API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            self.test_health_check,
            self.test_create_activity,
            self.test_get_all_activities,
            self.test_get_single_activity,
            self.test_get_nonexistent_activity,
            self.test_update_activity,
            self.test_update_nonexistent_activity,
            self.test_sync_activities,
            self.test_delete_activity,
            self.test_delete_nonexistent_activity
        ]
        
        for test in tests:
            test()
            print()  # Add spacing between tests
        
        # Cleanup
        self.cleanup_test_activities()
        
        # Summary
        print("=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"✅ Passed: {len(self.passed_tests)}")
        print(f"❌ Failed: {len(self.failed_tests)}")
        print(f"📈 Success Rate: {len(self.passed_tests)/(len(self.passed_tests)+len(self.failed_tests))*100:.1f}%")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"   - {test}")
        
        if self.passed_tests:
            print("\n✅ Passed Tests:")
            for test in self.passed_tests:
                print(f"   - {test}")
        
        return len(self.failed_tests) == 0

if __name__ == "__main__":
    tester = DailySyncAPITester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)