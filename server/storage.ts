import {
  type Service, type InsertService,
  type Provider, type InsertProvider,
  type BillingPeriod, type InsertBillingPeriod,
  type Meter, type InsertMeter,
  type MeterReading, type InsertMeterReading,
  type Tariff, type InsertTariff,
  type Payment, type InsertPayment,
  type Invoice, type InsertInvoice,
  type User, type InsertUser
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Service methods
  getServices(): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: string): Promise<boolean>;

  // Provider methods
  getProviders(): Promise<Provider[]>;
  getProvider(id: string): Promise<Provider | undefined>;
  createProvider(provider: InsertProvider): Promise<Provider>;
  updateProvider(id: string, provider: Partial<InsertProvider>): Promise<Provider | undefined>;
  deleteProvider(id: string): Promise<boolean>;

  // Billing Period methods
  getBillingPeriods(): Promise<BillingPeriod[]>;
  getBillingPeriod(id: string): Promise<BillingPeriod | undefined>;
  createBillingPeriod(billingPeriod: InsertBillingPeriod): Promise<BillingPeriod>;
  updateBillingPeriod(id: string, billingPeriod: Partial<InsertBillingPeriod>): Promise<BillingPeriod | undefined>;
  deleteBillingPeriod(id: string): Promise<boolean>;

  // Meter methods
  getMeters(): Promise<Meter[]>;
  getMeter(id: string): Promise<Meter | undefined>;
  createMeter(meter: InsertMeter): Promise<Meter>;
  updateMeter(id: string, meter: Partial<InsertMeter>): Promise<Meter | undefined>;
  deleteMeter(id: string): Promise<boolean>;

  // Meter Reading methods
  getMeterReadings(): Promise<MeterReading[]>;
  getMeterReading(id: string): Promise<MeterReading | undefined>;
  createMeterReading(meterReading: InsertMeterReading): Promise<MeterReading>;
  updateMeterReading(id: string, meterReading: Partial<InsertMeterReading>): Promise<MeterReading | undefined>;
  deleteMeterReading(id: string): Promise<boolean>;

  // Tariff methods
  getTariffs(): Promise<Tariff[]>;
  getTariff(id: string): Promise<Tariff | undefined>;
  createTariff(tariff: InsertTariff): Promise<Tariff>;
  updateTariff(id: string, tariff: Partial<InsertTariff>): Promise<Tariff | undefined>;
  deleteTariff(id: string): Promise<boolean>;

  // Payment methods
  getPayments(): Promise<Payment[]>;
  getPayment(id: string): Promise<Payment | undefined>;
  createPayment(payment: InsertPayment): Promise<Payment>;
  updatePayment(id: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  deletePayment(id: string): Promise<boolean>;

  // Invoice methods
  getInvoices(): Promise<Invoice[]>;
  getInvoice(id: string): Promise<Invoice | undefined>;
  createInvoice(invoice: InsertInvoice): Promise<Invoice>;
  updateInvoice(id: string, invoice: Partial<InsertInvoice>): Promise<Invoice | undefined>;
  deleteInvoice(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private services: Map<string, Service>;
  private providers: Map<string, Provider>;
  private billingPeriods: Map<string, BillingPeriod>;
  private meters: Map<string, Meter>;
  private meterReadings: Map<string, MeterReading>;
  private tariffs: Map<string, Tariff>;
  private payments: Map<string, Payment>;
  private invoices: Map<string, Invoice>;

  constructor() {
    this.users = new Map();
    this.services = new Map();
    this.providers = new Map();
    this.billingPeriods = new Map();
    this.meters = new Map();
    this.meterReadings = new Map();
    this.tariffs = new Map();
    this.payments = new Map();
    this.invoices = new Map();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Service methods
  async getServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: string): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async createService(insertService: InsertService): Promise<Service> {
    const id = randomUUID();
    const service: Service = {
      ...insertService,
      id,
      createdAt: new Date(),
    };
    this.services.set(id, service);
    return service;
  }

  async updateService(id: string, updates: Partial<InsertService>): Promise<Service | undefined> {
    const service = this.services.get(id);
    if (!service) return undefined;

    const updatedService = { ...service, ...updates };
    this.services.set(id, updatedService);
    return updatedService;
  }

  async deleteService(id: string): Promise<boolean> {
    return this.services.delete(id);
  }

  // Provider methods
  async getProviders(): Promise<Provider[]> {
    return Array.from(this.providers.values());
  }

  async getProvider(id: string): Promise<Provider | undefined> {
    return this.providers.get(id);
  }

  async createProvider(insertProvider: InsertProvider): Promise<Provider> {
    const id = randomUUID();
    const provider: Provider = {
      ...insertProvider,
      id,
      createdAt: new Date(),
    };
    this.providers.set(id, provider);
    return provider;
  }

  async updateProvider(id: string, updates: Partial<InsertProvider>): Promise<Provider | undefined> {
    const provider = this.providers.get(id);
    if (!provider) return undefined;

    const updatedProvider = { ...provider, ...updates };
    this.providers.set(id, updatedProvider);
    return updatedProvider;
  }

  async deleteProvider(id: string): Promise<boolean> {
    return this.providers.delete(id);
  }

  // Billing Period methods
  async getBillingPeriods(): Promise<BillingPeriod[]> {
    return Array.from(this.billingPeriods.values());
  }

  async getBillingPeriod(id: string): Promise<BillingPeriod | undefined> {
    return this.billingPeriods.get(id);
  }

  async createBillingPeriod(insertBillingPeriod: InsertBillingPeriod): Promise<BillingPeriod> {
    const id = randomUUID();
    const billingPeriod: BillingPeriod = {
      ...insertBillingPeriod,
      id,
      createdAt: new Date(),
    };
    this.billingPeriods.set(id, billingPeriod);
    return billingPeriod;
  }

  async updateBillingPeriod(id: string, updates: Partial<InsertBillingPeriod>): Promise<BillingPeriod | undefined> {
    const billingPeriod = this.billingPeriods.get(id);
    if (!billingPeriod) return undefined;

    const updatedBillingPeriod = { ...billingPeriod, ...updates };
    this.billingPeriods.set(id, updatedBillingPeriod);
    return updatedBillingPeriod;
  }

  async deleteBillingPeriod(id: string): Promise<boolean> {
    return this.billingPeriods.delete(id);
  }

  // Meter methods
  async getMeters(): Promise<Meter[]> {
    return Array.from(this.meters.values());
  }

  async getMeter(id: string): Promise<Meter | undefined> {
    return this.meters.get(id);
  }

  async createMeter(insertMeter: InsertMeter): Promise<Meter> {
    const id = randomUUID();
    const meter: Meter = {
      ...insertMeter,
      id,
      createdAt: new Date(),
    };
    this.meters.set(id, meter);
    return meter;
  }

  async updateMeter(id: string, updates: Partial<InsertMeter>): Promise<Meter | undefined> {
    const meter = this.meters.get(id);
    if (!meter) return undefined;

    const updatedMeter = { ...meter, ...updates };
    this.meters.set(id, updatedMeter);
    return updatedMeter;
  }

  async deleteMeter(id: string): Promise<boolean> {
    return this.meters.delete(id);
  }

  // Meter Reading methods
  async getMeterReadings(): Promise<MeterReading[]> {
    return Array.from(this.meterReadings.values());
  }

  async getMeterReading(id: string): Promise<MeterReading | undefined> {
    return this.meterReadings.get(id);
  }

  async createMeterReading(insertMeterReading: InsertMeterReading): Promise<MeterReading> {
    const id = randomUUID();
    const meterReading: MeterReading = {
      ...insertMeterReading,
      id,
      createdAt: new Date(),
    };
    this.meterReadings.set(id, meterReading);
    return meterReading;
  }

  async updateMeterReading(id: string, updates: Partial<InsertMeterReading>): Promise<MeterReading | undefined> {
    const meterReading = this.meterReadings.get(id);
    if (!meterReading) return undefined;

    const updatedMeterReading = { ...meterReading, ...updates };
    this.meterReadings.set(id, updatedMeterReading);
    return updatedMeterReading;
  }

  async deleteMeterReading(id: string): Promise<boolean> {
    return this.meterReadings.delete(id);
  }

  // Tariff methods
  async getTariffs(): Promise<Tariff[]> {
    return Array.from(this.tariffs.values());
  }

  async getTariff(id: string): Promise<Tariff | undefined> {
    return this.tariffs.get(id);
  }

  async createTariff(insertTariff: InsertTariff): Promise<Tariff> {
    const id = randomUUID();
    const tariff: Tariff = {
      ...insertTariff,
      id,
      createdAt: new Date(),
    };
    this.tariffs.set(id, tariff);
    return tariff;
  }

  async updateTariff(id: string, updates: Partial<InsertTariff>): Promise<Tariff | undefined> {
    const tariff = this.tariffs.get(id);
    if (!tariff) return undefined;

    const updatedTariff = { ...tariff, ...updates };
    this.tariffs.set(id, updatedTariff);
    return updatedTariff;
  }

  async deleteTariff(id: string): Promise<boolean> {
    return this.tariffs.delete(id);
  }

  // Payment methods
  async getPayments(): Promise<Payment[]> {
    return Array.from(this.payments.values());
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = {
      ...insertPayment,
      id,
      createdAt: new Date(),
    };
    this.payments.set(id, payment);
    return payment;
  }

  async updatePayment(id: string, updates: Partial<InsertPayment>): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (!payment) return undefined;

    const updatedPayment = { ...payment, ...updates };
    this.payments.set(id, updatedPayment);
    return updatedPayment;
  }

  async deletePayment(id: string): Promise<boolean> {
    return this.payments.delete(id);
  }

  // Invoice methods
  async getInvoices(): Promise<Invoice[]> {
    return Array.from(this.invoices.values());
  }

  async getInvoice(id: string): Promise<Invoice | undefined> {
    return this.invoices.get(id);
  }

  async createInvoice(insertInvoice: InsertInvoice): Promise<Invoice> {
    const id = randomUUID();
    const invoice: Invoice = {
      ...insertInvoice,
      id,
      createdAt: new Date(),
    };
    this.invoices.set(id, invoice);
    return invoice;
  }

  async updateInvoice(id: string, updates: Partial<InsertInvoice>): Promise<Invoice | undefined> {
    const invoice = this.invoices.get(id);
    if (!invoice) return undefined;

    const updatedInvoice = { ...invoice, ...updates };
    this.invoices.set(id, updatedInvoice);
    return updatedInvoice;
  }

  async deleteInvoice(id: string): Promise<boolean> {
    return this.invoices.delete(id);
  }
}

export const storage = new MemStorage();
