"""
ContractCommand — Comprehensive API Integration Tests
Tests auth, contracts, vendors, invoices, procurement, and dashboard APIs.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from django.core.management import call_command

User = get_user_model()


class ContractCommandAPITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        # Run seed data to populate test database
        call_command('seed_data', force=True, verbosity=0)

    def get_auth_token(self, username='admin', password='Admin@123'):
        response = self.client.post('/api/auth/login', {
            'username': username,
            'password': password
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        return response.data['token']

    def test_auth_login_success(self):
        """Test authentication login endpoint returns valid JWT token."""
        response = self.client.post('/api/auth/login', {
            'username': 'admin',
            'password': 'Admin@123'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['username'], 'admin')
        self.assertEqual(response.data['user']['role'], 'admin')

    def test_auth_login_invalid(self):
        """Test login with incorrect password returns 401."""
        response = self.client.post('/api/auth/login', {
            'username': 'admin',
            'password': 'WrongPassword!'
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_auth_profile(self):
        """Test GET /api/auth/profile with Bearer token."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/auth/profile')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['user']['username'], 'admin')

    def test_contracts_list_and_stats(self):
        """Test contracts listing and stats endpoint."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        # List contracts
        response = self.client.get('/api/contracts/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('contracts', response.data)
        self.assertIn('pagination', response.data)
        self.assertGreaterEqual(len(response.data['contracts']), 10)

        # Stats summary
        stats_resp = self.client.get('/api/contracts/stats/summary')
        self.assertEqual(stats_resp.status_code, status.HTTP_200_OK)
        self.assertIn('total', stats_resp.data)

    def test_vendors_list(self):
        """Test vendors list endpoint."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/api/vendors/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('vendors', response.data)
        self.assertGreaterEqual(len(response.data['vendors']), 5)

    def test_invoices_list(self):
        """Test invoices list endpoint."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/api/invoices/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('invoices', response.data)
        self.assertIn('summary', response.data)
        self.assertGreaterEqual(len(response.data['invoices']), 5)

    def test_procurement_list(self):
        """Test procurement plans list and summary endpoint."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/api/procurement/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('plans', response.data)
        self.assertIn('summary', response.data)
        self.assertGreaterEqual(len(response.data['plans']), 4)
        self.assertGreater(response.data['summary']['totalBudget'], 0)

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint returns complete aggregations."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/api/dashboard/stats')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('contracts', response.data)
        self.assertIn('vendors', response.data)
        self.assertIn('invoices', response.data)
        self.assertIn('procurement', response.data)
        self.assertIn('topVendors', response.data)

    def test_dashboard_activity(self):
        """Test dashboard activity feed endpoint."""
        token = self.get_auth_token()
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

        response = self.client.get('/api/dashboard/activity')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)
