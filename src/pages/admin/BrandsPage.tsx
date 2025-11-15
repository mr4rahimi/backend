import React, { useEffect, useState } from 'react';
import client from '../../api/client';
import { useForm, Controller } from 'react-hook-form';
import Select from 'react-select';
import { toast } from 'react-toastify';

type ServiceOpt = { value: number; label: string };
type Brand = { id: number; name: string; slug: string; services?: any[]; iconUrl?: string };

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [services, setServices] = useState<ServiceOpt[]>([]);
  const [editing, setEditing] = useState<Brand | null>(null);
  const { register, control, handleSubmit, reset } = useForm();

  async function load() {
    const [rb, rs] = await Promise.all([client.get('/admin/brands'), client.get('/admin/services')]);
    setBrands(rb.data);
    setServices(rs.data.map((s:any)=>({ value:s.id, label:s.name })));
  }

  useEffect(()=>{ load() }, []);

  function openCreate() {
    setEditing(null);
    reset({ name:'', slug:'', iconUrl:'', description:'', serviceIds:[] });
    (document.getElementById('brand-modal') as HTMLDialogElement)?.showModal?.();
  }

  function openEdit(b: Brand) {
    setEditing(b);
    reset({ ...b, serviceIds: (b.services||[]).map((x:any)=>x.service.id) });
    (document.getElementById('brand-modal') as HTMLDialogElement)?.showModal?.();
  }

  async function onSubmit(data:any) {
    try {
      const payload = { ...data, serviceIds: (data.serviceIds || []).map((v:any)=>v.value ?? v) };
      if (editing) {
        await client.put(`/admin/brands/${editing.id}`, payload);
        toast.success('برند ویرایش شد');
      } else {
        await client.post(`/admin/brands`, payload);
        toast.success('برند ایجاد شد');
      }
      (document.getElementById('brand-modal') as HTMLDialogElement)?.close?.();
      load();
    } catch(e:any) {
      toast.error(e?.response?.data?.message || 'خطا');
    }
  }

  async function remove(id:number) {
    if(!confirm('مطمئن هستید؟')) return;
    await client.delete(`/admin/brands/${id}`);
    toast.success('حذف شد');
    load();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold">برندها</h3>
        <button className="px-4 py-2 bg-accent text-white rounded" onClick={openCreate}>ایجاد برند</button>
      </div>

      <div className="grid gap-3">
        {brands.map(b => (
          <div key={b.id} className="bg-white p-3 rounded shadow-sm flex justify-between items-center">
            <div>
              <div className="font-semibold">{b.name}</div>
              <div className="text-sm text-gray-500">{b.slug}</div>
              <div className="text-xs mt-1">خدمات: {(b.services||[]).map((s:any)=>s.service.name).join(' ، ')}</div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-yellow-100 rounded" onClick={()=>openEdit(b)}>ویرایش</button>
              <button className="px-3 py-1 bg-red-100 rounded" onClick={()=>remove(b.id)}>حذف</button>
            </div>
          </div>
        ))}
      </div>

      <dialog id="brand-modal" className="p-0 rounded-md">
        <form className="p-6" onSubmit={handleSubmit(onSubmit)}>
          <h4 className="text-lg mb-2">{editing ? 'ویرایش برند' : 'ایجاد برند'}</h4>

          <div className="space-y-2">
            <input {...register('name',{required:true})} placeholder="نام برند" className="w-full p-2 border rounded" />
            <input {...register('slug')} placeholder="slug" className="w-full p-2 border rounded" />
            <input {...register('iconUrl')} placeholder="آدرس آیکن (URL)" className="w-full p-2 border rounded" />
            <textarea {...register('description')} placeholder="توضیحات" className="w-full p-2 border rounded" />

            <div>
              <label className="block mb-1">انتخاب خدمات مرتبط</label>
              <Controller
                control={control}
                name="serviceIds"
                render={({ field }) => (
                  <Select isMulti options={services} value={(field.value || []).map((v:any)=> services.find(s=>s.value=== (v.value ?? v) ))} onChange={(v)=>field.onChange(v)} />
                )}
              />
            </div>

            <div className="flex justify-end gap-2 mt-3">
              <button type="button" onClick={()=> (document.getElementById('brand-modal') as HTMLDialogElement).close()} className="px-4 py-2">انصراف</button>
              <button type="submit" className="px-4 py-2 bg-accent text-white rounded">{editing ? 'ذخیره' : 'ایجاد'}</button>
            </div>
          </div>
        </form>
      </dialog>
    </div>
  );
}
