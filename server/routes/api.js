import express from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

import * as authController from '../controllers/authController.js';
import * as visitsController from '../controllers/visitsController.js';
import * as prescriptionsController from '../controllers/prescriptionsController.js';
import * as reportsController from '../controllers/reportsController.js';
import * as vitalsController from '../controllers/vitalsController.js';
import * as shareController from '../controllers/shareController.js';
import * as timelineController from '../controllers/timelineController.js';
import * as searchController from '../controllers/searchController.js';

const router = express.Router();

// --- PUBLIC AUTH ROUTES ---
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// --- PROTECTED PROFILE ROUTES ---
router.get('/auth/me', authenticateToken, authController.getMe);
router.put('/auth/profile', authenticateToken, authController.updateProfile);

// --- DASHBOARD & GLOBAL SEARCH ---
router.get('/dashboard/stats', authenticateToken, searchController.getDashboardStats);
router.get('/search', authenticateToken, searchController.globalSearch);

// --- MEDICAL VISITS ---
router.get('/visits', authenticateToken, visitsController.getVisits);
router.get('/visits/:id', authenticateToken, visitsController.getVisitById);
router.post('/visits', authenticateToken, upload.single('prescription_file'), visitsController.createVisit);
router.put('/visits/:id', authenticateToken, visitsController.updateVisit);
router.delete('/visits/:id', authenticateToken, visitsController.deleteVisit);

// --- DIRECTORIES ---
router.get('/doctors', authenticateToken, visitsController.getDoctors);
router.get('/hospitals', authenticateToken, visitsController.getHospitals);

// --- PRESCRIPTIONS ---
router.get('/prescriptions', authenticateToken, prescriptionsController.getPrescriptions);
router.get('/prescriptions/:id', authenticateToken, prescriptionsController.getPrescriptions);
router.post('/prescriptions', authenticateToken, upload.single('prescription_file'), prescriptionsController.uploadPrescription);
router.delete('/prescriptions/:id', authenticateToken, prescriptionsController.deletePrescription);

// --- MEDICAL REPORTS ---
router.get('/reports', authenticateToken, reportsController.getReports);
router.get('/reports/:id', authenticateToken, reportsController.getReportById);
router.post('/reports', authenticateToken, upload.single('report_file'), reportsController.uploadReport);
router.delete('/reports/:id', authenticateToken, reportsController.deleteReport);

// --- VITALS TRACKING ---
router.get('/vitals', authenticateToken, vitalsController.getVitals);
router.get('/vitals/history/:type', authenticateToken, vitalsController.getVitalsHistory);
router.post('/vitals', authenticateToken, vitalsController.createVital);
router.delete('/vitals/:id', authenticateToken, vitalsController.deleteVital);

// --- TIMELINE ---
router.get('/timeline', authenticateToken, timelineController.getTimeline);

// --- RECORD SHARING (PATIENT CONTROLS) ---
router.get('/share', authenticateToken, shareController.getSharedLinks);
router.post('/share', authenticateToken, shareController.createShareLink);
router.patch('/share/:id/revoke', authenticateToken, shareController.revokeShareLink);
router.delete('/share/:id', authenticateToken, shareController.deleteShareLink);

// --- DOCTOR PUBLIC ACCESS PORTAL ---
router.get('/share/view/:token', shareController.getSharedRecordsForDoctor);

export default router;
