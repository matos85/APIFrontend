import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertServiceSchema,
  insertProviderSchema,
  insertBillingPeriodSchema,
  insertMeterSchema,
  insertMeterReadingSchema,
  insertTariffSchema,
  insertPaymentSchema,
  insertInvoiceSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Services routes
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  app.get("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.getService(req.params.id);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch service" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const result = insertServiceSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid service data", errors: result.error.errors });
      }
      const service = await storage.createService(result.data);
      res.status(201).json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to create service" });
    }
  });

  app.put("/api/services/:id", async (req, res) => {
    try {
      const result = insertServiceSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid service data", errors: result.error.errors });
      }
      const service = await storage.updateService(req.params.id, result.data);
      if (!service) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.json(service);
    } catch (error) {
      res.status(500).json({ message: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteService(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Service not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete service" });
    }
  });

  // Providers routes
  app.get("/api/providers", async (req, res) => {
    try {
      const providers = await storage.getProviders();
      res.json(providers);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch providers" });
    }
  });

  app.get("/api/providers/:id", async (req, res) => {
    try {
      const provider = await storage.getProvider(req.params.id);
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch provider" });
    }
  });

  app.post("/api/providers", async (req, res) => {
    try {
      const result = insertProviderSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid provider data", errors: result.error.errors });
      }
      const provider = await storage.createProvider(result.data);
      res.status(201).json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to create provider" });
    }
  });

  app.put("/api/providers/:id", async (req, res) => {
    try {
      const result = insertProviderSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid provider data", errors: result.error.errors });
      }
      const provider = await storage.updateProvider(req.params.id, result.data);
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to update provider" });
    }
  });

  app.delete("/api/providers/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProvider(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete provider" });
    }
  });

  // Billing Periods routes
  app.get("/api/billing-periods", async (req, res) => {
    try {
      const billingPeriods = await storage.getBillingPeriods();
      res.json(billingPeriods);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch billing periods" });
    }
  });

  app.get("/api/billing-periods/:id", async (req, res) => {
    try {
      const billingPeriod = await storage.getBillingPeriod(req.params.id);
      if (!billingPeriod) {
        return res.status(404).json({ message: "Billing period not found" });
      }
      res.json(billingPeriod);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch billing period" });
    }
  });

  app.post("/api/billing-periods", async (req, res) => {
    try {
      const result = insertBillingPeriodSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid billing period data", errors: result.error.errors });
      }
      const billingPeriod = await storage.createBillingPeriod(result.data);
      res.status(201).json(billingPeriod);
    } catch (error) {
      res.status(500).json({ message: "Failed to create billing period" });
    }
  });

  app.put("/api/billing-periods/:id", async (req, res) => {
    try {
      const result = insertBillingPeriodSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid billing period data", errors: result.error.errors });
      }
      const billingPeriod = await storage.updateBillingPeriod(req.params.id, result.data);
      if (!billingPeriod) {
        return res.status(404).json({ message: "Billing period not found" });
      }
      res.json(billingPeriod);
    } catch (error) {
      res.status(500).json({ message: "Failed to update billing period" });
    }
  });

  app.delete("/api/billing-periods/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteBillingPeriod(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Billing period not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete billing period" });
    }
  });

  // Meters routes
  app.get("/api/meters", async (req, res) => {
    try {
      const meters = await storage.getMeters();
      res.json(meters);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meters" });
    }
  });

  app.get("/api/meters/:id", async (req, res) => {
    try {
      const meter = await storage.getMeter(req.params.id);
      if (!meter) {
        return res.status(404).json({ message: "Meter not found" });
      }
      res.json(meter);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meter" });
    }
  });

  app.post("/api/meters", async (req, res) => {
    try {
      const result = insertMeterSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid meter data", errors: result.error.errors });
      }
      const meter = await storage.createMeter(result.data);
      res.status(201).json(meter);
    } catch (error) {
      res.status(500).json({ message: "Failed to create meter" });
    }
  });

  app.put("/api/meters/:id", async (req, res) => {
    try {
      const result = insertMeterSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid meter data", errors: result.error.errors });
      }
      const meter = await storage.updateMeter(req.params.id, result.data);
      if (!meter) {
        return res.status(404).json({ message: "Meter not found" });
      }
      res.json(meter);
    } catch (error) {
      res.status(500).json({ message: "Failed to update meter" });
    }
  });

  app.delete("/api/meters/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMeter(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Meter not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete meter" });
    }
  });

  // Meter Readings routes
  app.get("/api/meter-readings", async (req, res) => {
    try {
      const meterReadings = await storage.getMeterReadings();
      res.json(meterReadings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meter readings" });
    }
  });

  app.get("/api/meter-readings/:id", async (req, res) => {
    try {
      const meterReading = await storage.getMeterReading(req.params.id);
      if (!meterReading) {
        return res.status(404).json({ message: "Meter reading not found" });
      }
      res.json(meterReading);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch meter reading" });
    }
  });

  app.post("/api/meter-readings", async (req, res) => {
    try {
      const result = insertMeterReadingSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid meter reading data", errors: result.error.errors });
      }
      const meterReading = await storage.createMeterReading(result.data);
      res.status(201).json(meterReading);
    } catch (error) {
      res.status(500).json({ message: "Failed to create meter reading" });
    }
  });

  app.put("/api/meter-readings/:id", async (req, res) => {
    try {
      const result = insertMeterReadingSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid meter reading data", errors: result.error.errors });
      }
      const meterReading = await storage.updateMeterReading(req.params.id, result.data);
      if (!meterReading) {
        return res.status(404).json({ message: "Meter reading not found" });
      }
      res.json(meterReading);
    } catch (error) {
      res.status(500).json({ message: "Failed to update meter reading" });
    }
  });

  app.delete("/api/meter-readings/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteMeterReading(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Meter reading not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete meter reading" });
    }
  });

  // Tariffs routes
  app.get("/api/tariffs", async (req, res) => {
    try {
      const tariffs = await storage.getTariffs();
      res.json(tariffs);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tariffs" });
    }
  });

  app.get("/api/tariffs/:id", async (req, res) => {
    try {
      const tariff = await storage.getTariff(req.params.id);
      if (!tariff) {
        return res.status(404).json({ message: "Tariff not found" });
      }
      res.json(tariff);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch tariff" });
    }
  });

  app.post("/api/tariffs", async (req, res) => {
    try {
      const result = insertTariffSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid tariff data", errors: result.error.errors });
      }
      const tariff = await storage.createTariff(result.data);
      res.status(201).json(tariff);
    } catch (error) {
      res.status(500).json({ message: "Failed to create tariff" });
    }
  });

  app.put("/api/tariffs/:id", async (req, res) => {
    try {
      const result = insertTariffSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid tariff data", errors: result.error.errors });
      }
      const tariff = await storage.updateTariff(req.params.id, result.data);
      if (!tariff) {
        return res.status(404).json({ message: "Tariff not found" });
      }
      res.json(tariff);
    } catch (error) {
      res.status(500).json({ message: "Failed to update tariff" });
    }
  });

  app.delete("/api/tariffs/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTariff(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Tariff not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete tariff" });
    }
  });

  // Payments routes
  app.get("/api/payments", async (req, res) => {
    try {
      const payments = await storage.getPayments();
      res.json(payments);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });

  app.get("/api/payments/:id", async (req, res) => {
    try {
      const payment = await storage.getPayment(req.params.id);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch payment" });
    }
  });

  app.post("/api/payments", async (req, res) => {
    try {
      const result = insertPaymentSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid payment data", errors: result.error.errors });
      }
      const payment = await storage.createPayment(result.data);
      res.status(201).json(payment);
    } catch (error) {
      res.status(500).json({ message: "Failed to create payment" });
    }
  });

  app.put("/api/payments/:id", async (req, res) => {
    try {
      const result = insertPaymentSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid payment data", errors: result.error.errors });
      }
      const payment = await storage.updatePayment(req.params.id, result.data);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ message: "Failed to update payment" });
    }
  });

  app.delete("/api/payments/:id", async (req, res) => {
    try {
      const deleted = await storage.deletePayment(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete payment" });
    }
  });

  // Invoices routes
  app.get("/api/invoices", async (req, res) => {
    try {
      const invoices = await storage.getInvoices();
      res.json(invoices);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch invoices" });
    }
  });

  app.get("/api/invoices/:id", async (req, res) => {
    try {
      const invoice = await storage.getInvoice(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch invoice" });
    }
  });

  app.post("/api/invoices", async (req, res) => {
    try {
      const result = insertInvoiceSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid invoice data", errors: result.error.errors });
      }
      const invoice = await storage.createInvoice(result.data);
      res.status(201).json(invoice);
    } catch (error) {
      res.status(500).json({ message: "Failed to create invoice" });
    }
  });

  app.put("/api/invoices/:id", async (req, res) => {
    try {
      const result = insertInvoiceSchema.partial().safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({ message: "Invalid invoice data", errors: result.error.errors });
      }
      const invoice = await storage.updateInvoice(req.params.id, result.data);
      if (!invoice) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.json(invoice);
    } catch (error) {
      res.status(500).json({ message: "Failed to update invoice" });
    }
  });

  app.delete("/api/invoices/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteInvoice(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Invoice not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete invoice" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
