import { Request, Response } from 'express';
import { StaffService } from '../services/staff.service';

const staffService = new StaffService();

export class StaffController {
  /**
   * GET /api/staff
   */
  async getAllStaff(req: Request, res: Response) {
    try {
      const activeOnly = req.query.activeOnly === 'true';
      const staff = await staffService.getAllStaff(activeOnly);
      res.json({ success: true, data: staff });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/staff/:id
   */
  async getStaffById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const staff = await staffService.getStaffById(id);

      if (!staff) {
        return res.status(404).json({
          success: false,
          error: { message: '職員が見つかりません' },
        });
      }

      res.json({ success: true, data: staff });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * POST /api/staff
   */
  async createStaff(req: Request, res: Response) {
    try {
      const staff = await staffService.createStaff(req.body);
      res.status(201).json({ success: true, data: staff });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * PUT /api/staff/:id
   */
  async updateStaff(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const staff = await staffService.updateStaff(id, req.body);
      res.json({ success: true, data: staff });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * DELETE /api/staff/:id
   */
  async deleteStaff(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await staffService.deleteStaff(id);
      res.json({ success: true, message: '職員を削除しました' });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/staff/:id/analytics
   */
  async getStaffAnalytics(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const dateFrom = req.query.dateFrom
        ? new Date(req.query.dateFrom as string)
        : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const dateTo = req.query.dateTo
        ? new Date(req.query.dateTo as string)
        : new Date();

      const analytics = await staffService.getStaffAnalytics(id, dateFrom, dateTo);
      res.json({ success: true, data: analytics });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }
}
