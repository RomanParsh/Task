import React, { useState, useEffect } from 'react';
import HeaderAuthorized from '../components/layout/Headers/HeaderAuthorized';
import authFetch from '../utils/authFetch';

interface SalesSummary {
    totalAmount: number;
    totalDeals: number;
    dealsByStatus: { [key: string]: number };
    dealsByStage: { [key: string]: number };
    popularServices: Array<{
        serviceName: string;
        totalAmount: number;
        dealCount: number;
    }>;
    salesByMonth: { [key: string]: number };
    salesByQuarter: { [key: string]: number };
}

const Reports: React.FC = () => {
    const [summary, setSummary] = useState<SalesSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchSalesSummary();
    }, []);

    const fetchSalesSummary = async () => {
        try {
            setLoading(true);
            const response = await authFetch(
                'http://localhost:8080/reports/sales-summary',
            );
            if (!response.ok) {
                throw new Error('Не удалось загрузить отчет');
            }
            const data = await response.json();
            setSummary(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Произошла ошибка');
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
        }).format(amount);
    };

    if (loading) {
        return (
            <div className="min-h-screen">
                <HeaderAuthorized />
                <main className="px-6 py-4">
                    <div className="flex h-64 items-center justify-center">
                        <div className="text-lg text-gray-600">
                            Загрузка отчетов...
                        </div>
                    </div>
                </main>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen">
                <HeaderAuthorized />
                <main className="px-6 py-4">
                    <div className="rounded border border-red-400 bg-red-100 px-4 py-3 text-red-700">
                        {error}
                    </div>
                </main>
            </div>
        );
    }

    if (!summary) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <HeaderAuthorized />
            <main className="px-6 py-8">
                <div className="mx-auto max-w-7xl">
                    <h1 className="mb-8 text-3xl font-bold text-gray-900">
                        Отчеты по продажам
                    </h1>

                    {/* Основные метрики */}
                    <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h2 className="mb-2 text-lg font-semibold text-gray-700">
                                Общая сумма продаж
                            </h2>
                            <p className="text-3xl font-bold text-blue-600">
                                {formatCurrency(summary.totalAmount)}
                            </p>
                        </div>
                        <div className="rounded-lg bg-white p-6 shadow">
                            <h2 className="mb-2 text-lg font-semibold text-gray-700">
                                Всего сделок
                            </h2>
                            <p className="text-3xl font-bold text-green-600">
                                {summary.totalDeals}
                            </p>
                        </div>
                    </div>

                    {/* Сделки по статусам */}
                    <div className="mb-6 rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Сделки по статусам
                        </h2>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                            {Object.entries(summary.dealsByStatus).map(
                                ([status, count]) => (
                                    <div
                                        key={status}
                                        className="rounded-lg border p-4"
                                    >
                                        <div className="text-sm text-gray-600">
                                            {status}
                                        </div>
                                        <div className="text-2xl font-bold text-gray-800">
                                            {count}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Сделки по этапам */}
                    <div className="mb-6 rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Сделки по этапам
                        </h2>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {Object.entries(summary.dealsByStage).map(
                                ([stage, count]) => (
                                    <div
                                        key={stage}
                                        className="rounded-lg border p-4"
                                    >
                                        <div className="text-sm text-gray-600">
                                            {stage}
                                        </div>
                                        <div className="text-2xl font-bold text-gray-800">
                                            {count}
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>

                    {/* Популярные услуги */}
                    <div className="mb-6 rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Популярные услуги
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                            Услуга
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                            Общая сумма
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-gray-500 uppercase">
                                            Количество сделок
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {summary.popularServices.map(
                                        (service, index) => (
                                            <tr key={index}>
                                                <td className="px-6 py-4 text-sm font-medium whitespace-nowrap text-gray-900">
                                                    {service.serviceName}
                                                </td>
                                                <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
                                                    {formatCurrency(
                                                        service.totalAmount,
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-sm whitespace-nowrap text-gray-500">
                                                    {service.dealCount}
                                                </td>
                                            </tr>
                                        ),
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Продажи по месяцам */}
                    <div className="mb-6 rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Продажи по месяцам
                        </h2>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {Object.entries(summary.salesByMonth)
                                .sort()
                                .map(([month, amount]) => (
                                    <div
                                        key={month}
                                        className="rounded-lg border p-4"
                                    >
                                        <div className="text-sm text-gray-600">
                                            {month}
                                        </div>
                                        <div className="text-xl font-bold text-gray-800">
                                            {formatCurrency(amount)}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>

                    {/* Продажи по кварталам */}
                    <div className="rounded-lg bg-white p-6 shadow">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Продажи по кварталам
                        </h2>
                        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                            {Object.entries(summary.salesByQuarter)
                                .sort()
                                .map(([quarter, amount]) => (
                                    <div
                                        key={quarter}
                                        className="rounded-lg border p-4"
                                    >
                                        <div className="text-sm text-gray-600">
                                            {quarter}
                                        </div>
                                        <div className="text-xl font-bold text-gray-800">
                                            {formatCurrency(amount)}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Reports;
