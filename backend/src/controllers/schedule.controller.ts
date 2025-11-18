import { Request, Response } from 'express';
import { ScheduleService } from '../services/schedule.service';

const scheduleService = new ScheduleService();

export class ScheduleController {
  /**
   * GET /api/schedules
   */
  async getAllSchedules(req: Request, res: Response) {
    try {
      const dateFrom = req.query.dateFrom
        ? new Date(req.query.dateFrom as string)
        : undefined;
      const dateTo = req.query.dateTo
        ? new Date(req.query.dateTo as string)
        : undefined;
      const staffId = req.query.staffId as string | undefined;
      const clientId = req.query.clientId as string | undefined;
      const status = req.query.status as string | undefined;

      const schedules = await scheduleService.getAllSchedules(
        dateFrom,
        dateTo,
        staffId,
        clientId,
        status
      );

      res.json({ success: true, data: schedules });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/schedules/:id
   */
  async getScheduleById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const schedule = await scheduleService.getScheduleById(id);

      if (!schedule) {
        return res.status(404).json({
          success: false,
          error: { message: 'スケジュールが見つかりません' },
        });
      }

      res.json({ success: true, data: schedule });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * POST /api/schedules
   */
  async createSchedule(req: Request, res: Response) {
    try {
      const schedule = await scheduleService.createSchedule(req.body);
      res.status(201).json({ success: true, data: schedule });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * PUT /api/schedules/:id
   */
  async updateSchedule(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const schedule = await scheduleService.updateSchedule(id, req.body);
      res.json({ success: true, data: schedule });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * DELETE /api/schedules/:id
   */
  async deleteSchedule(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await scheduleService.deleteSchedule(id);
      res.json({ success: true, message: 'スケジュールを削除しました' });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * POST /api/schedules/optimize
   */
  async optimizeSchedules(req: Request, res: Response) {
    try {
      const result = await scheduleService.optimizeSchedules(req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * POST /api/schedules/reassign
   */
  async reassignSchedules(req: Request, res: Response) {
    try {
      const result = await scheduleService.reassignSchedules(req.body);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/schedules/summary/daily
   */
  async getDailySummary(req: Request, res: Response) {
    try {
      const date = req.query.date
        ? new Date(req.query.date as string)
        : new Date();

      const summary = await scheduleService.getDailySummary(date);
      res.json({ success: true, data: summary });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }
}
