"""
ContractCommand — Seed Data Command
Populates database with initial users, vendors, contracts, invoices, and procurement plans.
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from apps.vendors.models import Vendor, VendorEvaluation
from apps.contracts.models import Contract
from apps.invoices.models import Invoice
from apps.procurement.models import ProcurementPlan
from apps.core.models import AuditLog

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds initial defense contract, vendor, invoice, and procurement data.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--force',
            action='store_true',
            help='Force re-seeding even if users already exist.',
        )

    def handle(self, *args, **options):
        if User.objects.exists() and not options['force']:
            self.stdout.write(self.style.WARNING('[WARNING] Database already contains users. Use --force to re-seed.'))
            return

        if options['force']:
            self.stdout.write('Clearing existing records...')
            AuditLog.objects.all().delete()
            Invoice.objects.all().delete()
            Contract.objects.all().delete()
            VendorEvaluation.objects.all().delete()
            Vendor.objects.all().delete()
            ProcurementPlan.objects.all().delete()
            User.objects.all().delete()

        self.stdout.write('[INFO] Seeding database with defense domain data...')

        # ─── 1. USERS ──────────────────────────────────────────────
        users_data = [
            {'username': 'admin', 'email': 'admin@contractcommand.mil', 'password': 'Admin@123', 'full_name': 'Col. James Mitchell', 'role': 'admin', 'department': 'Program Management Office', 'is_staff': True, 'is_superuser': True},
            {'username': 'cofficer', 'email': 'carter@contractcommand.mil', 'password': 'Officer@123', 'full_name': 'Maj. Sarah Carter', 'role': 'contract_officer', 'department': 'Contracting Division'},
            {'username': 'finance', 'email': 'finance@contractcommand.mil', 'password': 'Finance@123', 'full_name': 'Capt. David Chen', 'role': 'finance_officer', 'department': 'Finance & Accounting'},
            {'username': 'procure', 'email': 'procure@contractcommand.mil', 'password': 'Procure@123', 'full_name': 'Lt. Maria Rodriguez', 'role': 'procurement_officer', 'department': 'Procurement Division'},
            {'username': 'viewer', 'email': 'viewer@contractcommand.mil', 'password': 'Viewer@123', 'full_name': 'Sgt. Robert Kim', 'role': 'viewer', 'department': 'Operations'},
        ]

        created_users = {}
        for u in users_data:
            user = User(
                username=u['username'],
                email=u['email'],
                full_name=u['full_name'],
                role=u['role'],
                department=u['department'],
                is_staff=u.get('is_staff', False),
                is_superuser=u.get('is_superuser', False),
            )
            user.set_password(u['password'])
            user.save()
            created_users[u['username']] = user

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(created_users)} users'))

        # ─── 2. VENDORS ────────────────────────────────────────────
        vendors_data = [
            {'vendor_code': 'VND-001', 'company_name': 'Northstar Defense Systems', 'contact_name': 'Thomas Blake', 'email': 'tblake@northstardef.com', 'phone': '703-555-0142', 'address': '1200 Defense Blvd', 'city': 'Arlington', 'state': 'VA', 'zip_code': '22201', 'cage_code': '3N7K2', 'duns_number': '078945612', 'classification': 'large_business', 'status': 'active', 'capabilities': 'Radar systems, Electronic warfare, Communication equipment'},
            {'vendor_code': 'VND-002', 'company_name': 'Pacific Aerospace Corp', 'contact_name': 'Jennifer Wu', 'email': 'jwu@pacificaero.com', 'phone': '858-555-0198', 'address': '4500 Innovation Dr', 'city': 'San Diego', 'state': 'CA', 'zip_code': '92121', 'cage_code': '5P8R1', 'duns_number': '045612378', 'classification': 'large_business', 'status': 'active', 'capabilities': 'Aircraft components, Avionics, Propulsion systems'},
            {'vendor_code': 'VND-003', 'company_name': 'CyberShield Technologies', 'contact_name': 'Marcus Johnson', 'email': 'mjohnson@cybershield.com', 'phone': '410-555-0267', 'address': '890 Cyber Way', 'city': 'Columbia', 'state': 'MD', 'zip_code': '21046', 'cage_code': '7C2S4', 'duns_number': '089123456', 'classification': 'small_business', 'status': 'active', 'capabilities': 'Cybersecurity, Network defense, Threat intelligence'},
            {'vendor_code': 'VND-004', 'company_name': 'Ironclad Logistics LLC', 'contact_name': 'Patricia Adams', 'email': 'padams@ironcladlog.com', 'phone': '256-555-0345', 'address': '2100 Supply Chain Rd', 'city': 'Huntsville', 'state': 'AL', 'zip_code': '35801', 'cage_code': '1I9L6', 'duns_number': '067891234', 'classification': 'small_disadvantaged', 'status': 'active', 'capabilities': 'Supply chain management, Warehousing, Transportation'},
            {'vendor_code': 'VND-005', 'company_name': 'Sentinel Ground Systems', 'contact_name': 'Robert Torres', 'email': 'rtorres@sentinelgs.com', 'phone': '520-555-0423', 'address': '3300 Desert Range Blvd', 'city': 'Tucson', 'state': 'AZ', 'zip_code': '85701', 'cage_code': '4S5G8', 'duns_number': '034567891', 'classification': 'veteran_owned', 'status': 'active', 'capabilities': 'Vehicle armor, Ground sensors, Tactical communications'},
            {'vendor_code': 'VND-006', 'company_name': 'Aurora Maritime Solutions', 'contact_name': 'Lisa Chang', 'email': 'lchang@auroramaritime.com', 'phone': '757-555-0512', 'address': '700 Harbor View Ln', 'city': 'Norfolk', 'state': 'VA', 'zip_code': '23510', 'cage_code': '2A3M7', 'duns_number': '012345678', 'classification': 'woman_owned', 'status': 'active', 'capabilities': 'Naval systems, Ship maintenance, Maritime electronics'},
            {'vendor_code': 'VND-007', 'company_name': 'Pinnacle IT Services', 'contact_name': 'David Okafor', 'email': 'dokafor@pinnacleit.com', 'phone': '571-555-0634', 'address': '5600 Technology Park', 'city': 'Reston', 'state': 'VA', 'zip_code': '20190', 'cage_code': '6P4I9', 'duns_number': '056789123', 'classification': '8a', 'status': 'active', 'capabilities': 'Cloud computing, Software development, IT infrastructure'},
            {'vendor_code': 'VND-008', 'company_name': 'Apex Tactical Solutions', 'contact_name': 'Kevin Murphy', 'email': 'kmurphy@apextactical.com', 'phone': '910-555-0756', 'address': '1800 Warrior Way', 'city': 'Fayetteville', 'state': 'NC', 'zip_code': '28301', 'cage_code': '8A1T3', 'duns_number': '023456789', 'classification': 'small_business', 'status': 'active', 'capabilities': 'Training systems, Simulation, Tactical gear'},
        ]

        created_vendors = []
        for v in vendors_data:
            vendor = Vendor.objects.create(**v)
            created_vendors.append(vendor)

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(created_vendors)} vendors'))

        # ─── 3. CONTRACTS ──────────────────────────────────────────
        contracts_data = [
            {'contract_number': 'W911NF-26-C-0001', 'title': 'Advanced Radar Modernization Program', 'description': 'Complete modernization of legacy AN/TPS-80 G/ATOR radar systems across 12 installations', 'vendor_idx': 0, 'contract_type': 'cost_plus_fixed_fee', 'status': 'active', 'value': 45750000, 'funded_amount': 38000000, 'start_date': '2026-01-15', 'end_date': '2028-06-30', 'priority': 'critical', 'classification': 'confidential', 'funding_source': 'RDT&E', 'program_office': 'PEO IEW&S'},
            {'contract_number': 'FA8601-26-D-0042', 'title': 'Next-Gen Avionics Integration Suite', 'description': 'Development and integration of Block 4 avionics software for F-35 platform', 'vendor_idx': 1, 'contract_type': 'firm_fixed_price', 'status': 'active', 'value': 28900000, 'funded_amount': 28900000, 'start_date': '2026-03-01', 'end_date': '2027-12-31', 'priority': 'high', 'classification': 'secret', 'funding_source': 'Procurement', 'program_office': 'PEO Aviation'},
            {'contract_number': 'HC1028-26-F-0108', 'title': 'Enterprise Cybersecurity Operations Center', 'description': 'Design, build, and operate 24/7 cybersecurity monitoring center for CONUS networks', 'vendor_idx': 2, 'contract_type': 'time_and_materials', 'status': 'active', 'value': 12400000, 'funded_amount': 8500000, 'start_date': '2026-02-01', 'end_date': '2029-01-31', 'priority': 'critical', 'classification': 'cui', 'funding_source': 'O&M', 'program_office': 'DISA'},
            {'contract_number': 'W56HZV-26-C-0215', 'title': 'Forward Operating Base Supply Chain Management', 'description': 'End-to-end logistics support for 8 forward operating locations', 'vendor_idx': 3, 'contract_type': 'indefinite_delivery', 'status': 'active', 'value': 8750000, 'funded_amount': 6200000, 'start_date': '2026-04-01', 'end_date': '2028-03-31', 'priority': 'high', 'classification': 'unclassified', 'funding_source': 'O&M', 'program_office': 'DLA'},
            {'contract_number': 'W15QKN-26-D-0033', 'title': 'MRAP Vehicle Armor Upgrade Kit', 'description': 'Production and installation of Gen-III reactive armor kits for 450 MRAP vehicles', 'vendor_idx': 4, 'contract_type': 'firm_fixed_price', 'status': 'pending_approval', 'value': 67200000, 'funded_amount': 0, 'start_date': '2026-07-01', 'end_date': '2028-12-31', 'priority': 'critical', 'classification': 'confidential', 'funding_source': 'Procurement', 'program_office': 'PEO Ground Combat Systems'},
            {'contract_number': 'N00024-26-C-5501', 'title': 'Destroyer Hull Maintenance & Repair', 'description': 'Scheduled maintenance and hull repair for DDG-51 class destroyers during drydock', 'vendor_idx': 5, 'contract_type': 'cost_plus_incentive', 'status': 'active', 'value': 34100000, 'funded_amount': 22000000, 'start_date': '2025-11-01', 'end_date': '2027-04-30', 'priority': 'high', 'classification': 'unclassified', 'funding_source': 'O&M', 'program_office': 'NAVSEA'},
            {'contract_number': 'HC1047-26-F-0092', 'title': 'DoD Cloud Migration Phase III', 'description': 'Migration of 200+ legacy applications to IL5 cloud environment', 'vendor_idx': 6, 'contract_type': 'time_and_materials', 'status': 'active', 'value': 18600000, 'funded_amount': 12000000, 'start_date': '2026-01-01', 'end_date': '2027-12-31', 'priority': 'high', 'classification': 'cui', 'funding_source': 'RDT&E', 'program_office': 'DISA'},
            {'contract_number': 'W911QY-26-C-0076', 'title': 'Joint Force Training Simulation Platform', 'description': 'Development of VR/AR-based joint force training simulation system', 'vendor_idx': 7, 'contract_type': 'cost_plus_fixed_fee', 'status': 'draft', 'value': 22300000, 'funded_amount': 0, 'start_date': '2026-09-01', 'end_date': '2029-08-31', 'priority': 'medium', 'classification': 'unclassified', 'funding_source': 'RDT&E', 'program_office': 'PEO STRI'},
            {'contract_number': 'FA8604-25-D-0180', 'title': 'Satellite Communication Ground Terminal Upgrade', 'description': 'Upgrade of 35 SATCOM ground terminals to support WGS-11+', 'vendor_idx': 0, 'contract_type': 'firm_fixed_price', 'status': 'completed', 'value': 15800000, 'funded_amount': 15800000, 'start_date': '2025-03-01', 'end_date': '2026-08-31', 'priority': 'medium', 'classification': 'confidential', 'funding_source': 'Procurement', 'program_office': 'SMC'},
            {'contract_number': 'W912DY-26-C-0041', 'title': 'Base Infrastructure Modernization - Fort Liberty', 'description': 'Electrical grid modernization and smart building installation', 'vendor_idx': 3, 'contract_type': 'firm_fixed_price', 'status': 'active', 'value': 9200000, 'funded_amount': 9200000, 'start_date': '2026-05-15', 'end_date': '2027-11-30', 'priority': 'medium', 'classification': 'unclassified', 'funding_source': 'MILCON', 'program_office': 'USACE'},
            {'contract_number': 'N68335-26-C-0288', 'title': 'Undersea Warfare Sensor Array Development', 'description': 'R&D for next-generation passive sonar arrays for submarine fleet', 'vendor_idx': 5, 'contract_type': 'cost_plus_fixed_fee', 'status': 'pending_approval', 'value': 52400000, 'funded_amount': 0, 'start_date': '2027-01-01', 'end_date': '2030-12-31', 'priority': 'critical', 'classification': 'secret', 'funding_source': 'RDT&E', 'program_office': 'PEO IWS'},
            {'contract_number': 'HC1084-25-F-0314', 'title': 'Zero Trust Network Architecture Implementation', 'description': 'Enterprise-wide zero trust security architecture deployment', 'vendor_idx': 2, 'contract_type': 'time_and_materials', 'status': 'completed', 'value': 7800000, 'funded_amount': 7800000, 'start_date': '2025-06-01', 'end_date': '2026-05-31', 'priority': 'high', 'classification': 'cui', 'funding_source': 'O&M', 'program_office': 'DISA'},
        ]

        created_contracts = []
        for c in contracts_data:
            vendor_idx = c.pop('vendor_idx')
            contract = Contract.objects.create(
                vendor=created_vendors[vendor_idx],
                assigned_to=created_users['cofficer'],
                **c
            )
            created_contracts.append(contract)

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(created_contracts)} contracts'))

        # ─── 4. INVOICES ───────────────────────────────────────────
        invoices_data = [
            {'invoice_number': 'INV-2026-0001', 'contract_idx': 0, 'vendor_idx': 0, 'amount': 2850000, 'tax_amount': 0, 'issue_date': '2026-04-15', 'due_date': '2026-05-15', 'status': 'paid', 'description': 'Milestone 1 - System Design Review completion'},
            {'invoice_number': 'INV-2026-0002', 'contract_idx': 0, 'vendor_idx': 0, 'amount': 4200000, 'tax_amount': 0, 'issue_date': '2026-07-01', 'due_date': '2026-07-31', 'status': 'approved', 'description': 'Milestone 2 - Prototype delivery and testing'},
            {'invoice_number': 'INV-2026-0003', 'contract_idx': 1, 'vendor_idx': 1, 'amount': 7225000, 'tax_amount': 0, 'issue_date': '2026-06-01', 'due_date': '2026-06-30', 'status': 'paid', 'description': 'Q1 deliverable - Avionics software integration'},
            {'invoice_number': 'INV-2026-0004', 'contract_idx': 2, 'vendor_idx': 2, 'amount': 1033333, 'tax_amount': 0, 'issue_date': '2026-05-01', 'due_date': '2026-05-31', 'status': 'paid', 'description': 'Monthly operations - May 2026'},
            {'invoice_number': 'INV-2026-0005', 'contract_idx': 2, 'vendor_idx': 2, 'amount': 1033333, 'tax_amount': 0, 'issue_date': '2026-06-01', 'due_date': '2026-06-30', 'status': 'paid', 'description': 'Monthly operations - June 2026'},
            {'invoice_number': 'INV-2026-0006', 'contract_idx': 2, 'vendor_idx': 2, 'amount': 1033333, 'tax_amount': 0, 'issue_date': '2026-07-01', 'due_date': '2026-07-31', 'status': 'pending', 'description': 'Monthly operations - July 2026'},
            {'invoice_number': 'INV-2026-0007', 'contract_idx': 3, 'vendor_idx': 3, 'amount': 875000, 'tax_amount': 0, 'issue_date': '2026-06-15', 'due_date': '2026-07-15', 'status': 'under_review', 'description': 'Q2 logistics support services'},
            {'invoice_number': 'INV-2026-0008', 'contract_idx': 5, 'vendor_idx': 5, 'amount': 5100000, 'tax_amount': 0, 'issue_date': '2026-03-01', 'due_date': '2026-03-31', 'status': 'paid', 'description': 'Hull inspection and repair phase 1'},
            {'invoice_number': 'INV-2026-0009', 'contract_idx': 5, 'vendor_idx': 5, 'amount': 6200000, 'tax_amount': 0, 'issue_date': '2026-06-15', 'due_date': '2026-07-15', 'status': 'approved', 'description': 'Drydock maintenance phase 2'},
            {'invoice_number': 'INV-2026-0010', 'contract_idx': 6, 'vendor_idx': 6, 'amount': 3100000, 'tax_amount': 0, 'issue_date': '2026-04-01', 'due_date': '2026-04-30', 'status': 'paid', 'description': 'Cloud migration sprint 1-4'},
            {'invoice_number': 'INV-2026-0011', 'contract_idx': 6, 'vendor_idx': 6, 'amount': 3100000, 'tax_amount': 0, 'issue_date': '2026-07-01', 'due_date': '2026-07-31', 'status': 'pending', 'description': 'Cloud migration sprint 5-8'},
            {'invoice_number': 'INV-2026-0012', 'contract_idx': 9, 'vendor_idx': 3, 'amount': 2300000, 'tax_amount': 0, 'issue_date': '2026-08-01', 'due_date': '2026-08-31', 'status': 'pending', 'description': 'Electrical grid upgrade phase 1'},
        ]

        created_invoices = []
        for inv in invoices_data:
            contract_idx = inv.pop('contract_idx')
            vendor_idx = inv.pop('vendor_idx')
            total = inv['amount'] + inv['tax_amount']
            paid_d = inv['due_date'] if inv['status'] == 'paid' else None
            invoice = Invoice.objects.create(
                contract=created_contracts[contract_idx],
                vendor=created_vendors[vendor_idx],
                total_amount=total,
                paid_date=paid_d,
                **inv
            )
            created_invoices.append(invoice)

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(created_invoices)} invoices'))

        # ─── 5. PROCUREMENT PLANS ──────────────────────────────────
        plans_data = [
            {'plan_number': 'PP-FY26-001', 'title': 'Electronic Warfare Suite Acquisition', 'description': 'Acquire next-generation EW capabilities for brigade combat teams', 'fiscal_year': 2026, 'department': 'PEO IEW&S', 'total_budget': 85000000, 'allocated_amount': 45750000, 'spent_amount': 12000000, 'status': 'active', 'priority': 'critical', 'acquisition_method': 'Full & Open Competition', 'justification': 'Current EW systems reaching end of service life. Threat environment requires modernization.'},
            {'plan_number': 'PP-FY26-002', 'title': 'Cybersecurity Infrastructure Modernization', 'description': 'Upgrade enterprise cybersecurity posture across all installations', 'fiscal_year': 2026, 'department': 'DISA', 'total_budget': 42000000, 'allocated_amount': 20200000, 'spent_amount': 7800000, 'status': 'active', 'priority': 'critical', 'acquisition_method': 'Small Business Set-Aside', 'justification': 'Zero trust mandate compliance and increased cyber threats.'},
            {'plan_number': 'PP-FY27-001', 'title': 'Next-Gen Rotary Wing Maintenance', 'description': 'Long-term maintenance contract for UH-60M and CH-47F fleets', 'fiscal_year': 2027, 'department': 'PEO Aviation', 'total_budget': 120000000, 'allocated_amount': 0, 'spent_amount': 0, 'status': 'submitted', 'priority': 'high', 'acquisition_method': 'Sole Source', 'justification': 'OEM-specific maintenance requirements for safety-critical aircraft.'},
            {'plan_number': 'PP-FY27-002', 'title': 'Autonomous Logistics Vehicle Program', 'description': 'Develop and field autonomous resupply vehicles for contested environments', 'fiscal_year': 2027, 'department': 'DLA', 'total_budget': 56000000, 'allocated_amount': 0, 'spent_amount': 0, 'status': 'draft', 'priority': 'medium', 'acquisition_method': 'Full & Open Competition', 'justification': 'Reduce logistician exposure in high-threat areas.'},
            {'plan_number': 'PP-FY26-003', 'title': 'Training Range Modernization', 'description': 'Digital upgrade of 5 CONUS training ranges with VR/AR integration', 'fiscal_year': 2026, 'department': 'PEO STRI', 'total_budget': 35000000, 'allocated_amount': 22300000, 'spent_amount': 0, 'status': 'approved', 'priority': 'medium', 'acquisition_method': 'Full & Open Competition', 'justification': 'Training ranges require digital modernization for multi-domain operations.'},
            {'plan_number': 'PP-FY26-004', 'title': 'Maritime Surveillance Enhancement', 'description': 'Procure advanced sensor suites for littoral surveillance operations', 'fiscal_year': 2026, 'department': 'NAVSEA', 'total_budget': 68000000, 'allocated_amount': 34100000, 'spent_amount': 5100000, 'status': 'active', 'priority': 'high', 'acquisition_method': 'Full & Open Competition', 'justification': 'Expand maritime domain awareness in contested waters.'},
        ]

        created_plans = []
        for p in plans_data:
            plan = ProcurementPlan.objects.create(**p)
            created_plans.append(plan)

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(created_plans)} procurement plans'))

        # ─── 6. VENDOR EVALUATIONS ─────────────────────────────────
        evaluations_data = [
            {'vendor_idx': 0, 'contract_idx': 0, 'technical': 4.5, 'cost': 3.8, 'schedule': 4.2, 'quality': 4.7, 'mgmt': 4.0, 'recommendation': 'very_good', 'strengths': 'Excellent technical expertise, proven track record with DoD systems', 'weaknesses': 'Cost proposals tend to be on the higher side', 'comments': 'Recommended for complex technical programs'},
            {'vendor_idx': 1, 'contract_idx': 1, 'technical': 4.8, 'cost': 3.5, 'schedule': 3.9, 'quality': 4.6, 'mgmt': 4.3, 'recommendation': 'very_good', 'strengths': 'World-class avionics capability, strong engineering team', 'weaknesses': 'Schedule performance could improve', 'comments': 'Premier vendor for aviation programs'},
            {'vendor_idx': 2, 'contract_idx': 2, 'technical': 4.2, 'cost': 4.5, 'schedule': 4.0, 'quality': 4.1, 'mgmt': 3.8, 'recommendation': 'satisfactory', 'strengths': 'Competitive pricing, good cyber expertise', 'weaknesses': 'Management processes still maturing', 'comments': 'Good value for cyber operations contracts'},
            {'vendor_idx': 3, 'contract_idx': 3, 'technical': 3.9, 'cost': 4.3, 'schedule': 4.5, 'quality': 3.7, 'mgmt': 4.1, 'recommendation': 'satisfactory', 'strengths': 'Excellent schedule performance, responsive to requirements', 'weaknesses': 'Quality control needs improvement in some areas', 'comments': 'Reliable logistics partner'},
            {'vendor_idx': 4, 'contract_idx': None, 'technical': 4.6, 'cost': 4.0, 'schedule': 4.3, 'quality': 4.8, 'mgmt': 4.2, 'recommendation': 'exceptional', 'strengths': 'Superior product quality, veteran-owned commitment to service', 'weaknesses': 'Limited production capacity', 'comments': 'Top performer for ground systems'},
            {'vendor_idx': 5, 'contract_idx': 5, 'technical': 4.4, 'cost': 3.6, 'schedule': 3.8, 'quality': 4.5, 'mgmt': 4.1, 'recommendation': 'very_good', 'strengths': 'Deep maritime expertise, excellent quality work', 'weaknesses': 'Cost overruns on previous contracts', 'comments': 'Recommended for complex naval maintenance'},
        ]

        for ev in evaluations_data:
            overall = (ev['technical'] + ev['cost'] + ev['schedule'] + ev['quality'] + ev['mgmt']) / 5.0
            vendor = created_vendors[ev['vendor_idx']]
            contract = created_contracts[ev['contract_idx']] if ev['contract_idx'] is not None else None

            VendorEvaluation.objects.create(
                vendor=vendor,
                contract=contract,
                evaluator=created_users['cofficer'],
                evaluation_period='FY2026 Q1-Q2',
                technical_score=ev['technical'],
                cost_score=ev['cost'],
                schedule_score=ev['schedule'],
                quality_score=ev['quality'],
                management_score=ev['mgmt'],
                overall_score=overall,
                strengths=ev['strengths'],
                weaknesses=ev['weaknesses'],
                comments=ev['comments'],
                recommendation=ev['recommendation']
            )

            # Update vendor ratings
            vendor.rating = overall
            vendor.past_performance_score = overall
            vendor.save()

        self.stdout.write(self.style.SUCCESS(f'  [OK] Created {len(evaluations_data)} vendor evaluations & updated ratings'))

        # ─── 7. INITIAL AUDIT LOGS ─────────────────────────────────
        AuditLog.objects.create(
            user=created_users['admin'],
            username=created_users['admin'].username,
            action='SYSTEM_INIT',
            entity_type='system',
            entity_id='core',
            description='System initialized with seed defense domain dataset',
            ip_address='127.0.0.1'
        )

        self.stdout.write(self.style.SUCCESS('\n=== ContractCommand database seeded successfully! ==='))
        self.stdout.write(self.style.SUCCESS('Default Credentials:'))
        self.stdout.write('   Admin:       admin / Admin@123')
        self.stdout.write('   Contract:    cofficer / Officer@123')
        self.stdout.write('   Finance:     finance / Finance@123')
        self.stdout.write('   Procurement: procure / Procure@123')
        self.stdout.write('   Viewer:      viewer / Viewer@123\n')
