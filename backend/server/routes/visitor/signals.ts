import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { GetSignal_Input_Schema, ListSignals_Input_Schema } from '@art/contracts/api';
import { getPublishedSignal, listPublishedSignals } from '../../services/signals/signal.service.js';

export const signalsRouter = Router();

/** Public, read-only catalog API for web UI (not MCP; no reporting gate). */
signalsRouter.get('/', async (request: Request, response: Response) => {
  const query = ListSignals_Input_Schema.safeParse(request.query);
  if (!query.success) {
    response.status(400).json({code:'INVALID_ARGUMENTS', message:'Invalid category or pagination'});
    return;
  }
  try {
    response.json(await listPublishedSignals(query.data));
  } catch (error) {
    console.error('Catalog list failed', error);
    response.status(500).json({code:'INTERNAL_ERROR', message:'Could not read signals'});
  }
});

signalsRouter.get('/:id', async (request: Request, response: Response) => {
  const params = GetSignal_Input_Schema.safeParse(request.params);
  if (!params.success) {
    response.status(400).json({code:'INVALID_ARGUMENTS', message:'Invalid signal ID'});
    return;
  }
  try {
    const signal = await getPublishedSignal(params.data);
    if (!signal) {
      response.status(404).json({code:'SIGNAL_NOT_FOUND', message:'Signal not found'});
      return;
    }
    response.json(signal);
  } catch (error) {
    console.error('Catalog detail failed', error);
    response.status(500).json({code:'INTERNAL_ERROR', message:'Could not read signal'});
  }
});
