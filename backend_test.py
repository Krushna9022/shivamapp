#!/usr/bin/env python3
"""
Backend API Testing for Daily Task & Routine App
Tests all CRUD operations for tasks and categories endpoints
"""

import requests
import json
import uuid
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://dayroutine.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/api"

class TaskAPITester:
    def __init__(self):
        self.base_url = API_BASE
        self.created_task_ids = []
        self.test_results = {
            'passed': 0,
            'failed': 0,
            'errors': []
        }
    
    def log_result(self, test_name, success, message=""):
        """Log test results"""
        if success:
            self.test_results['passed'] += 1
            print(f"✅ {test_name}: PASSED {message}")
        else:
            self.test_results['failed'] += 1
            self.test_results['errors'].append(f"{test_name}: {message}")
            print(f"❌ {test_name}: FAILED {message}")
    
    def test_basic_connectivity(self):
        """Test GET /api/ - Basic connectivity"""
        try:
            response = requests.get(f"{self.base_url}/")
            if response.status_code == 200:
                data = response.json()
                if 'message' in data and 'Daily Task' in data['message']:
                    self.log_result("Basic Connectivity", True, f"Status: {response.status_code}")
                    return True
                else:
                    self.log_result("Basic Connectivity", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_result("Basic Connectivity", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Basic Connectivity", False, f"Exception: {str(e)}")
            return False
    
    def test_get_empty_tasks(self):
        """Test GET /api/tasks - Should return empty array initially"""
        try:
            response = requests.get(f"{self.base_url}/tasks")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Empty Tasks", True, f"Returned {len(data)} tasks")
                    return True
                else:
                    self.log_result("Get Empty Tasks", False, f"Expected array, got: {type(data)}")
                    return False
            else:
                self.log_result("Get Empty Tasks", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Get Empty Tasks", False, f"Exception: {str(e)}")
            return False
    
    def test_get_categories(self):
        """Test GET /api/categories - Should return predefined categories"""
        try:
            response = requests.get(f"{self.base_url}/categories")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list) and len(data) > 0:
                    # Check if categories have required fields
                    required_fields = ['id', 'name', 'color', 'icon']
                    first_category = data[0]
                    has_all_fields = all(field in first_category for field in required_fields)
                    
                    if has_all_fields:
                        expected_categories = ['Work', 'Personal', 'Health', 'Learning', 'Finance', 'Social']
                        category_names = [cat['name'] for cat in data]
                        has_expected = all(name in category_names for name in expected_categories)
                        
                        if has_expected:
                            self.log_result("Get Categories", True, f"Found {len(data)} categories with all required fields")
                            return True
                        else:
                            self.log_result("Get Categories", False, f"Missing expected categories. Found: {category_names}")
                            return False
                    else:
                        self.log_result("Get Categories", False, f"Categories missing required fields: {required_fields}")
                        return False
                else:
                    self.log_result("Get Categories", False, f"Expected non-empty array, got: {data}")
                    return False
            else:
                self.log_result("Get Categories", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Get Categories", False, f"Exception: {str(e)}")
            return False
    
    def test_create_basic_task(self):
        """Test POST /api/tasks - Create basic task with required fields"""
        try:
            task_data = {
                "title": "Complete project documentation",
                "description": "Write comprehensive documentation for the new feature",
                "category": "Work"
            }
            
            response = requests.post(f"{self.base_url}/tasks", json=task_data)
            if response.status_code == 200:
                data = response.json()
                
                # Check required fields
                required_fields = ['id', 'title', 'description', 'category', 'routineTime', 'completed', 'createdAt', 'updatedAt']
                has_all_fields = all(field in data for field in required_fields)
                
                if has_all_fields:
                    # Verify UUID format
                    try:
                        uuid.UUID(data['id'])
                        is_valid_uuid = True
                    except ValueError:
                        is_valid_uuid = False
                    
                    if is_valid_uuid:
                        self.created_task_ids.append(data['id'])
                        self.log_result("Create Basic Task", True, f"Task created with ID: {data['id']}")
                        return True
                    else:
                        self.log_result("Create Basic Task", False, f"Invalid UUID format: {data['id']}")
                        return False
                else:
                    missing_fields = [field for field in required_fields if field not in data]
                    self.log_result("Create Basic Task", False, f"Missing fields: {missing_fields}")
                    return False
            else:
                self.log_result("Create Basic Task", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_result("Create Basic Task", False, f"Exception: {str(e)}")
            return False
    
    def test_create_full_task(self):
        """Test POST /api/tasks - Create task with all fields including due date"""
        try:
            due_date = (datetime.now() + timedelta(days=7)).isoformat()
            task_data = {
                "title": "Morning workout routine",
                "description": "30-minute cardio and strength training",
                "category": "Health",
                "routineTime": "morning",
                "dueDate": due_date
            }
            
            response = requests.post(f"{self.base_url}/tasks", json=task_data)
            if response.status_code == 200:
                data = response.json()
                
                # Verify all fields are set correctly
                checks = [
                    data['title'] == task_data['title'],
                    data['description'] == task_data['description'],
                    data['category'] == task_data['category'],
                    data['routineTime'] == task_data['routineTime'],
                    data['dueDate'] is not None,
                    data['completed'] == False
                ]
                
                if all(checks):
                    self.created_task_ids.append(data['id'])
                    self.log_result("Create Full Task", True, f"Task created with all fields: {data['id']}")
                    return True
                else:
                    self.log_result("Create Full Task", False, f"Field validation failed. Data: {data}")
                    return False
            else:
                self.log_result("Create Full Task", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Create Full Task", False, f"Exception: {str(e)}")
            return False
    
    def test_create_task_different_categories(self):
        """Test creating tasks with different categories and routine times"""
        try:
            test_cases = [
                {"title": "Team meeting", "category": "Work", "routineTime": "afternoon"},
                {"title": "Read a book", "category": "Learning", "routineTime": "evening"},
                {"title": "Budget review", "category": "Finance", "routineTime": "morning"},
                {"title": "Call family", "category": "Social", "routineTime": "evening"}
            ]
            
            success_count = 0
            for i, task_data in enumerate(test_cases):
                response = requests.post(f"{self.base_url}/tasks", json=task_data)
                if response.status_code == 200:
                    data = response.json()
                    if data['category'] == task_data['category'] and data['routineTime'] == task_data['routineTime']:
                        self.created_task_ids.append(data['id'])
                        success_count += 1
                    else:
                        print(f"  ⚠️  Task {i+1} field mismatch: expected {task_data}, got category={data['category']}, routineTime={data['routineTime']}")
                else:
                    print(f"  ⚠️  Task {i+1} creation failed: {response.status_code}")
            
            if success_count == len(test_cases):
                self.log_result("Create Tasks Different Categories", True, f"Created {success_count}/{len(test_cases)} tasks")
                return True
            else:
                self.log_result("Create Tasks Different Categories", False, f"Only {success_count}/{len(test_cases)} tasks created successfully")
                return False
        except Exception as e:
            self.log_result("Create Tasks Different Categories", False, f"Exception: {str(e)}")
            return False
    
    def test_create_task_missing_title(self):
        """Test POST /api/tasks - Error case with missing title"""
        try:
            task_data = {
                "description": "This task has no title",
                "category": "Personal"
            }
            
            response = requests.post(f"{self.base_url}/tasks", json=task_data)
            if response.status_code == 400:
                data = response.json()
                if 'error' in data and 'title' in data['error'].lower():
                    self.log_result("Create Task Missing Title", True, f"Correctly returned 400 error: {data['error']}")
                    return True
                else:
                    self.log_result("Create Task Missing Title", False, f"Wrong error message: {data}")
                    return False
            else:
                self.log_result("Create Task Missing Title", False, f"Expected 400, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Create Task Missing Title", False, f"Exception: {str(e)}")
            return False
    
    def test_update_task_completion(self):
        """Test PUT /api/tasks/{id} - Toggle completion status"""
        if not self.created_task_ids:
            self.log_result("Update Task Completion", False, "No tasks available to update")
            return False
        
        try:
            task_id = self.created_task_ids[0]
            update_data = {"completed": True}
            
            response = requests.put(f"{self.base_url}/tasks/{task_id}", json=update_data)
            if response.status_code == 200:
                data = response.json()
                if data['completed'] == True and data['id'] == task_id:
                    # Test toggling back to false
                    update_data = {"completed": False}
                    response2 = requests.put(f"{self.base_url}/tasks/{task_id}", json=update_data)
                    if response2.status_code == 200:
                        data2 = response2.json()
                        if data2['completed'] == False:
                            self.log_result("Update Task Completion", True, f"Successfully toggled completion for task {task_id}")
                            return True
                        else:
                            self.log_result("Update Task Completion", False, f"Failed to toggle back to false: {data2}")
                            return False
                    else:
                        self.log_result("Update Task Completion", False, f"Second update failed: {response2.status_code}")
                        return False
                else:
                    self.log_result("Update Task Completion", False, f"Update failed: {data}")
                    return False
            else:
                self.log_result("Update Task Completion", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Update Task Completion", False, f"Exception: {str(e)}")
            return False
    
    def test_update_task_details(self):
        """Test PUT /api/tasks/{id} - Update task details"""
        if len(self.created_task_ids) < 2:
            self.log_result("Update Task Details", False, "Not enough tasks available to update")
            return False
        
        try:
            task_id = self.created_task_ids[1]
            update_data = {
                "title": "Updated task title",
                "description": "Updated description with more details",
                "category": "Learning",
                "routineTime": "evening"
            }
            
            response = requests.put(f"{self.base_url}/tasks/{task_id}", json=update_data)
            if response.status_code == 200:
                data = response.json()
                
                # Verify all updates were applied
                checks = [
                    data['title'] == update_data['title'],
                    data['description'] == update_data['description'],
                    data['category'] == update_data['category'],
                    data['routineTime'] == update_data['routineTime'],
                    data['id'] == task_id,
                    'updatedAt' in data
                ]
                
                if all(checks):
                    self.log_result("Update Task Details", True, f"Successfully updated task {task_id}")
                    return True
                else:
                    self.log_result("Update Task Details", False, f"Some fields not updated correctly: {data}")
                    return False
            else:
                self.log_result("Update Task Details", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Update Task Details", False, f"Exception: {str(e)}")
            return False
    
    def test_update_nonexistent_task(self):
        """Test PUT /api/tasks/{id} - Error case for non-existent task"""
        try:
            fake_id = str(uuid.uuid4())
            update_data = {"title": "This should fail"}
            
            response = requests.put(f"{self.base_url}/tasks/{fake_id}", json=update_data)
            if response.status_code == 404:
                data = response.json()
                if 'error' in data and 'not found' in data['error'].lower():
                    self.log_result("Update Nonexistent Task", True, f"Correctly returned 404: {data['error']}")
                    return True
                else:
                    self.log_result("Update Nonexistent Task", False, f"Wrong error message: {data}")
                    return False
            else:
                self.log_result("Update Nonexistent Task", False, f"Expected 404, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Update Nonexistent Task", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_existing_task(self):
        """Test DELETE /api/tasks/{id} - Delete existing task"""
        if not self.created_task_ids:
            self.log_result("Delete Existing Task", False, "No tasks available to delete")
            return False
        
        try:
            task_id = self.created_task_ids.pop()  # Remove from list as we're deleting it
            
            response = requests.delete(f"{self.base_url}/tasks/{task_id}")
            if response.status_code == 200:
                data = response.json()
                if 'message' in data and 'deleted' in data['message'].lower():
                    # Verify task is actually deleted by trying to fetch it
                    get_response = requests.get(f"{self.base_url}/tasks")
                    if get_response.status_code == 200:
                        tasks = get_response.json()
                        task_still_exists = any(task['id'] == task_id for task in tasks)
                        if not task_still_exists:
                            self.log_result("Delete Existing Task", True, f"Task {task_id} successfully deleted")
                            return True
                        else:
                            self.log_result("Delete Existing Task", False, f"Task {task_id} still exists after deletion")
                            return False
                    else:
                        self.log_result("Delete Existing Task", False, f"Could not verify deletion: {get_response.status_code}")
                        return False
                else:
                    self.log_result("Delete Existing Task", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_result("Delete Existing Task", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Delete Existing Task", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_nonexistent_task(self):
        """Test DELETE /api/tasks/{id} - Error case for non-existent task"""
        try:
            fake_id = str(uuid.uuid4())
            
            response = requests.delete(f"{self.base_url}/tasks/{fake_id}")
            if response.status_code == 404:
                data = response.json()
                if 'error' in data and 'not found' in data['error'].lower():
                    self.log_result("Delete Nonexistent Task", True, f"Correctly returned 404: {data['error']}")
                    return True
                else:
                    self.log_result("Delete Nonexistent Task", False, f"Wrong error message: {data}")
                    return False
            else:
                self.log_result("Delete Nonexistent Task", False, f"Expected 404, got {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Delete Nonexistent Task", False, f"Exception: {str(e)}")
            return False
    
    def test_get_tasks_after_operations(self):
        """Test GET /api/tasks - Verify tasks after CRUD operations"""
        try:
            response = requests.get(f"{self.base_url}/tasks")
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    # Verify remaining tasks have correct structure
                    if len(data) > 0:
                        task = data[0]
                        required_fields = ['id', 'title', 'description', 'category', 'routineTime', 'completed', 'createdAt', 'updatedAt']
                        has_all_fields = all(field in task for field in required_fields)
                        
                        if has_all_fields:
                            self.log_result("Get Tasks After Operations", True, f"Found {len(data)} tasks with correct structure")
                            return True
                        else:
                            missing_fields = [field for field in required_fields if field not in task]
                            self.log_result("Get Tasks After Operations", False, f"Tasks missing fields: {missing_fields}")
                            return False
                    else:
                        self.log_result("Get Tasks After Operations", True, "No tasks remaining (expected after deletions)")
                        return True
                else:
                    self.log_result("Get Tasks After Operations", False, f"Expected array, got: {type(data)}")
                    return False
            else:
                self.log_result("Get Tasks After Operations", False, f"Status: {response.status_code}")
                return False
        except Exception as e:
            self.log_result("Get Tasks After Operations", False, f"Exception: {str(e)}")
            return False
    
    def test_cors_headers(self):
        """Test CORS headers are present"""
        try:
            response = requests.get(f"{self.base_url}/")
            cors_headers = [
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Methods',
                'Access-Control-Allow-Headers'
            ]
            
            present_headers = [header for header in cors_headers if header in response.headers]
            
            if len(present_headers) >= 2:  # At least 2 CORS headers should be present
                self.log_result("CORS Headers", True, f"Found CORS headers: {present_headers}")
                return True
            else:
                self.log_result("CORS Headers", False, f"Missing CORS headers. Found: {present_headers}")
                return False
        except Exception as e:
            self.log_result("CORS Headers", False, f"Exception: {str(e)}")
            return False
    
    def cleanup_remaining_tasks(self):
        """Clean up any remaining test tasks"""
        for task_id in self.created_task_ids:
            try:
                requests.delete(f"{self.base_url}/tasks/{task_id}")
            except:
                pass  # Ignore cleanup errors
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting Daily Task & Routine App Backend API Tests")
        print(f"📍 Testing API at: {self.base_url}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            self.test_basic_connectivity,
            self.test_get_empty_tasks,
            self.test_get_categories,
            self.test_create_basic_task,
            self.test_create_full_task,
            self.test_create_task_different_categories,
            self.test_create_task_missing_title,
            self.test_update_task_completion,
            self.test_update_task_details,
            self.test_update_nonexistent_task,
            self.test_delete_existing_task,
            self.test_delete_nonexistent_task,
            self.test_get_tasks_after_operations,
            self.test_cors_headers
        ]
        
        for test in tests:
            test()
        
        # Cleanup
        self.cleanup_remaining_tasks()
        
        # Summary
        print("=" * 60)
        print(f"📊 TEST SUMMARY")
        print(f"✅ Passed: {self.test_results['passed']}")
        print(f"❌ Failed: {self.test_results['failed']}")
        print(f"📈 Success Rate: {(self.test_results['passed'] / (self.test_results['passed'] + self.test_results['failed']) * 100):.1f}%")
        
        if self.test_results['errors']:
            print(f"\n🔍 FAILED TESTS:")
            for error in self.test_results['errors']:
                print(f"  • {error}")
        
        return self.test_results

if __name__ == "__main__":
    tester = TaskAPITester()
    results = tester.run_all_tests()