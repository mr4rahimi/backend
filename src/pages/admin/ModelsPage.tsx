// src/pages/admin/ModelsPage.tsx
import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { useForm } from 'react-hook-form';
import Papa from 'papaparse';
import { toast } from 'react-toastify';

type Brand = { id: number; name: string; slug?: string };
type Service = { id: number; name: string; slug?: string };
type DeviceModel = { id: number; name: string; code?: string; brandId?: number; serviceId?: number; brand?: Brand; service?: Service };

export default function ModelsPage(){
  const [brands, setBrands] = useState<Brand[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [models, setModels] = useState<DeviceModel[]>([]);
  const { register, handleSubmit, reset } = useForm();

  async function load(){
    try {
      const [rb, rs, rm] = await Promise.all([
        client.get('/admin/brands'),
        client.get('/admin/services'),
        client.get('/admin/models'),
      ]);
      setBrands(rb.data);
      setServices(rs.data);
      setModels(rm.data);
    } catch(err:any) {
      console.error('Failed to load models/brands/services', err);
      toast.error('خطا در بارگذاری داده‌ها');
    }
  }

  useEffect(()=>{ load() }, []);

  // single create
  async function onCreate(rawData: any){
    try{
      // sanitize & validate
      const payload: any = {
        name: (rawData.name || '').trim(),
        code: rawData.code ? String(rawData.code).trim() : undefined,
        brandId: rawData.brandId ? Number(rawData.brandId) : undefined,
        serviceId: rawData.serviceId ? Number(rawData.serviceId) : undefined,
      };

      if (!payload.name) {
        toast.error('نام مدل الزامی است');
        return;
      }
      if (!payload.brandId) {
        toast.error('برند را انتخاب کنید');
        return;
      }

      const res = await client.post('/admin/models', payload);
      toast.success('مدل ساخته شد');
      reset();
      load();
    } catch(e:any) {
      console.error('Create model error:', e);
      // Axios error: e.response may contain server validation message
      if (e?.response) {
        console.error('Server response:', e.response);
        toast.error(e.response?.data?.message || 'خطای سرور هنگام ساخت مدل');
      } else {
        toast.error('خطا در ارسال درخواست (Network)');
      }
    }
  }

  // CSV bulk
  async function onBulk(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0];
    if(!f) return;
    Papa.parse(f, {
      header: true,
      skipEmptyLines: true,
      complete: async (results: Papa.ParseResult<Record<string,string>>) => {
        // results.data is array of rows
        const rows = results.data as Record<string,string>[];
        const items: any[] = [];
        for (const row of rows) {
          // attempt to resolve brandId/serviceId from various columns
          let brandId: number | undefined = undefined;
          let serviceId: number | undefined = undefined;

          // try brandId column
          if (row.brandId) brandId = Number(row.brandId);
          // try brand name/slug
          if (!brandId && (row.brand || row.brandSlug)) {
            const b = brands.find(b => b.name === row.brand || b.slug === row.brandSlug);
            if (b) brandId = b.id;
          }

          if (row.serviceId) serviceId = Number(row.serviceId);
          if (!serviceId && (row.service || row.serviceSlug)) {
            const s = services.find(s => s.name === row.service || s.slug === row.serviceSlug);
            if (s) serviceId = s.id;
          }

          const name = (row.name || '').trim();
          if (!name || !brandId) continue; // skip invalid rows

          items.push({
            name,
            code: row.code || undefined,
            brandId,
            serviceId: serviceId ?? undefined,
          });
        }

        if (!items.length) {
          toast.error('هیچ رکورد معتبری پیدا نشد در CSV');
          return;
        }

        try {
          const resp = await client.post('/admin/models/bulk', items);
          toast.success('بارگذاری دسته‌ای انجام شد');
          load();
        } catch (err:any) {
          console.error('Bulk create error', err);
          if (err?.response) {
            toast.error(err.response?.data?.message || 'خطای سرور هنگام بارگذاری دسته‌ای');
          } else {
            toast.error('خطا در ارسال درخواست bulk');
          }
        }
      },
      error: (err) => {
        console.error('CSV parse error', err);
        toast.error('خطا در خواندن فایل CSV');
      }
    });
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold">مدل‌ها</h3>
        <div className="flex gap-2">
          <label className="px-4 py-2 bg-gray-100 rounded cursor-pointer">
            آپلود CSV
            <input type="file" accept=".csv" className="hidden" onChange={onBulk} />
          </label>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow-sm mb-4">
        <form onSubmit={handleSubmit(onCreate)} className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input {...register('name')} placeholder="نام مدل" className="p-2 border rounded" />
          <select {...register('brandId')} className="p-2 border rounded">
            <option value="">انتخاب برند</option>
            {brands.map(b=> <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select {...register('serviceId')} className="p-2 border rounded">
            <option value="">انتخاب سرویس (اختیاری)</option>
            {services.map(s=> <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>

          <input {...register('code')} placeholder="کد مدل (اختیاری)" className="p-2 border rounded" />
          <div className="md:col-span-2 flex gap-2 justify-end">
            <button type="submit" className="px-4 py-2 bg-accent text-white rounded">اضافه کن</button>
          </div>
        </form>
      </div>

      <div className="grid gap-2">
        {models.map(m => (
          <div key={m.id} className="bg-white p-3 rounded shadow-sm flex justify-between items-center">
            <div>
              <div className="font-semibold">{m.name}</div>
              <div className="text-sm text-gray-500">{m.code}</div>
            </div>
            <div className="text-xs text-gray-500">برند: {m.brand?.name || m.brandId} — سرویس: {m.service?.name || '-'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}