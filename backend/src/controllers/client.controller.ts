import { Request, Response } from 'express';
import { ClientService } from '../services/client.service';

const clientService = new ClientService();

export class ClientController {
  /**
   * GET /api/clients
   */
  async getAllClients(req: Request, res: Response) {
    try {
      const activeOnly = req.query.activeOnly === 'true';
      const clients = await clientService.getAllClients(activeOnly);
      res.json({ success: true, data: clients });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/clients/:id
   */
  async getClientById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const client = await clientService.getClientById(id);

      if (!client) {
        return res.status(404).json({
          success: false,
          error: { message: '利用者が見つかりません' },
        });
      }

      res.json({ success: true, data: client });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * POST /api/clients
   */
  async createClient(req: Request, res: Response) {
    try {
      const client = await clientService.createClient(req.body);
      res.status(201).json({ success: true, data: client });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * PUT /api/clients/:id
   */
  async updateClient(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const client = await clientService.updateClient(id, req.body);
      res.json({ success: true, data: client });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * DELETE /api/clients/:id
   */
  async deleteClient(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await clientService.deleteClient(id);
      res.json({ success: true, message: '利用者を削除しました' });
    } catch (error: any) {
      res.status(400).json({
        success: false,
        error: { message: error.message },
      });
    }
  }

  /**
   * GET /api/clients/stats/care-level
   */
  async getStatsByCareLevel(req: Request, res: Response) {
    try {
      const stats = await clientService.getClientStatsByCareLevel();
      res.json({ success: true, data: stats });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        error: { message: error.message },
      });
    }
  }
}
