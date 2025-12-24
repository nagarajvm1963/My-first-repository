import React from 'react';
import { ShoppingCart, AlertTriangle, CheckCircle, Package } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const formatINR = (amount: number) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
};

export const ProcurementModule: React.FC = () => {
  const { inventory } = useData();

  const lowStockCount = inventory.filter(i => i.quantity <= i.reorderPoint).length;

  return (
    <div className="space-y-6">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                <ShoppingCart size={100} />
            </div>
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm mr-3">
                     <ShoppingCart size={24} className="text-white" />
                </div>
                <p className="text-blue-100 text-sm font-medium">Open Purchase Orders</p>
            </div>
            <h3 className="text-3xl font-bold ml-1">12</h3>
        </div>

        <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden group">
            <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                <AlertTriangle size={100} />
            </div>
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm mr-3">
                     <AlertTriangle size={24} className="text-white" />
                </div>
                <p className="text-amber-100 text-sm font-medium">Low Stock Alerts</p>
            </div>
            <h3 className="text-3xl font-bold ml-1">{lowStockCount}</h3>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-2xl shadow-lg text-white relative overflow-hidden group">
             <div className="absolute right-0 top-0 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform">
                <CheckCircle size={100} />
            </div>
            <div className="flex items-center mb-2">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm mr-3">
                     <CheckCircle size={24} className="text-white" />
                </div>
                <p className="text-emerald-100 text-sm font-medium">Deliveries Today</p>
            </div>
            <h3 className="text-3xl font-bold ml-1">5</h3>
        </div>
      </div>

      <div className="bg-white shadow-sm rounded-xl border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
          <h2 className="text-lg font-bold text-slate-800">Inventory Status</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Item Name</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Stock Level</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Unit Price (INR)</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Value</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-100">
              {inventory.map((item) => {
                const isLowStock = item.quantity <= item.reorderPoint;
                return (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                            <div className="p-2 bg-slate-100 rounded-lg mr-3 text-slate-500">
                                <Package size={18} />
                            </div>
                            <div>
                                <div className="text-sm font-semibold text-slate-800">{item.name}</div>
                                <div className="text-xs text-slate-400">ID: {item.id}</div>
                            </div>
                        </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{item.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-slate-800 font-semibold">{item.quantity} <span className="text-slate-500 font-normal text-xs">{item.unit}</span></div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{formatINR(item.unitPrice)}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-800">{formatINR(item.quantity * item.unitPrice)}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isLowStock ? (
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          Low Stock
                        </span>
                      ) : (
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          In Stock
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
