/* eslint-disable no-unused-vars */
import session from "models/session.js";
import user from "models/user.js";
import authorization from "models/authorization.js";
import trashEvent from "models/trashEvent.js";
import { useRouter } from "next/router";
import useSWR from "swr";
import React, { useState, useEffect } from "react";
import { translateMaterial, translateDiscardReason } from "@/lib/dictionary";

import { AppSidebar } from "@/components/ui/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { Card } from "@/components/ui/card";
import {
  LogOut,
  Filter,
  Search,
  Calendar,
  Cpu,
  Box,
  Clock,
  CheckCircle2,
  Users,
  Ban,
} from "lucide-react";

const fetcher = (url) => fetch(url).then((res) => res.json());

export default function HistoryPage({
  availableClasses = [],
  availableReviewers = [],
}) {
  const router = useRouter();

  const [page, setPage] = useState(1);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const [filterStatus, setFilterStatus] = useState("all");
  const [filterMaterial, setFilterMaterial] = useState("all");
  const [filterDays, setFilterDays] = useState("all");
  const [filterConfidence, setFilterConfidence] = useState(0);
  const [filterReviewer, setFilterReviewer] = useState("all");

  const queryParams = new URLSearchParams({
    page: page.toString(),
    status: filterStatus,
    material: filterMaterial,
    days: filterDays,
    min_confidence: filterConfidence,
    reviewer: filterReviewer,
  }).toString();

  const { data, error } = useSWR(
    `/api/v1/trash-events?${queryParams}`,
    fetcher,
  );
  const eventsList = data?.events || [];
  const isLoading = !data && !error;

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/sessions", { method: "DELETE" });
    } finally {
      router.push("/");
    }
  };

  const formatConfidence = (val) => `${(Number(val) * 100).toFixed(1)}%`;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderStatusBadge = (reviewStatus, discardReason) => {
    if (reviewStatus === "pending") {
      return (
        <span className="bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 font-medium px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 w-fit">
          <Clock size={12} />
          Revisão
        </span>
      );
    }

    if (reviewStatus === "invalid") {
      return (
        <span
          title={translateDiscardReason(discardReason)}
          className="bg-red-500/10 text-red-400 border border-red-500/20 font-medium px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 w-fit"
        >
          <Ban size={12} />
          Descartada
          {discardReason ? ` (${translateDiscardReason(discardReason)})` : ""}
        </span>
      );
    }

    return (
      <span className="bg-green-500/10 text-green-500 border border-green-500/20 font-medium px-2.5 py-1 rounded-md text-xs flex items-center gap-1.5 w-fit">
        <CheckCircle2 size={12} />
        Processado
      </span>
    );
  };

  const handleFilterChange = (setter, value) => {
    setter(value);
    setPage(1);
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#242424]">
        <header
          className="flex h-16 items-center justify-between border-b border-[#374151] px-4 bg-[#1f1f1f] text-white w-full"
          style={{ fontFamily: "sans-serif" }}
        >
          <div className="flex items-center gap-2">
            <SidebarTrigger className="-ml-1 hover:bg-[#374151] text-gray-400" />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage className="text-gray-300 font-medium">
                    Histórico de Classificações
                  </BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-300 bg-[#242424] border border-[#374151] rounded-md hover:bg-[#374151] hover:text-white transition-colors"
          >
            <LogOut size={16} /> Sair
          </button>
        </header>

        <div
          style={{ fontFamily: "sans-serif" }}
          className="min-h-screen bg-[#242424] p-8 text-white"
        >
          <div className="mb-8">
            <h2 className="text-3xl font-bold tracking-tight text-[#16a34a] flex items-center gap-3">
              <Search size={28} /> Histórico de Leituras
            </h2>
            <p className="text-gray-400 mt-1 text-sm">
              Monitore os eventos registrados pelas lixeiras inteligentes e
              avalie a precisão do modelo.
            </p>
          </div>

          {/* Filter Bar */}
          <Card className="bg-[#1f1f1f] border-[#374151] p-4 mb-6 text-white">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <div className="w-full">
                <label className="text-xs font-medium text-gray-400 uppercase flex items-center gap-1 mb-2">
                  <Filter size={14} /> Status
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) =>
                    handleFilterChange(setFilterStatus, e.target.value)
                  }
                  className="w-full bg-[#242424] border border-[#374151] rounded-md px-3 py-2 text-sm focus:border-[#16a34a] focus:outline-none"
                >
                  <option value="all">Todos os Status</option>
                  <option value="approved">Aprovados</option>
                  <option value="corrected">Corrigidos</option>
                  <option value="pending">Aguardando Revisão</option>
                  <option value="invalid">Descartadas</option>
                </select>
              </div>

              <div className="w-full">
                <label className="text-xs font-medium text-gray-400 uppercase flex items-center gap-1 mb-2">
                  <Box size={14} /> Classe
                </label>
                <select
                  value={filterMaterial}
                  onChange={(e) =>
                    handleFilterChange(setFilterMaterial, e.target.value)
                  }
                  className="w-full bg-[#242424] border border-[#374151] rounded-md px-3 py-2 text-sm focus:border-[#16a34a] focus:outline-none"
                >
                  <option value="all">Todas as Classes</option>
                  {availableClasses.map((material) => (
                    <option key={material} value={material}>
                      {translateMaterial(material)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="w-full">
                <label className="text-xs font-medium text-gray-400 uppercase flex items-center gap-1 mb-2">
                  <Calendar size={14} /> Período
                </label>
                <select
                  value={filterDays}
                  onChange={(e) =>
                    handleFilterChange(setFilterDays, e.target.value)
                  }
                  className="w-full bg-[#242424] border border-[#374151] rounded-md px-3 py-2 text-sm focus:border-[#16a34a] focus:outline-none"
                >
                  <option value="all">Todo o período</option>
                  <option value="1">Últimas 24 horas</option>
                  <option value="7">Últimos 7 dias</option>
                  <option value="30">Últimos 30 dias</option>
                  <option value="90">Últimos 3 meses</option>
                  <option value="180">Últimos 6 meses</option>
                </select>
              </div>

              <div className="w-full">
                <label className="text-xs font-medium text-gray-400 uppercase flex items-center gap-1 mb-2">
                  <Cpu size={14} /> Confiança Mínima IA
                </label>
                <select
                  value={filterConfidence}
                  onChange={(e) =>
                    handleFilterChange(setFilterConfidence, e.target.value)
                  }
                  className="w-full bg-[#242424] border border-[#374151] rounded-md px-3 py-2 text-sm focus:border-[#16a34a] focus:outline-none"
                >
                  <option value="0">Qualquer precisão</option>
                  <option value="0.7">Acima de 70%</option>
                  <option value="0.8">Acima de 80%</option>
                  <option value="0.9">Acima de 90%</option>
                </select>
              </div>

              <div className="w-full">
                <label className="text-xs font-medium text-gray-400 uppercase flex items-center gap-1 mb-2">
                  <Users size={14} /> Validador
                </label>
                <select
                  value={filterReviewer}
                  onChange={(e) =>
                    handleFilterChange(setFilterReviewer, e.target.value)
                  }
                  className="w-full bg-[#242424] border border-[#374151] rounded-md px-3 py-2 text-sm focus:border-[#16a34a] focus:outline-none"
                >
                  <option value="all">Qualquer usuário</option>
                  <option value="system">Sistema / Automático</option>
                  {availableReviewers.map((rev) => (
                    <option key={rev} value={rev}>
                      {rev}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          <Card className="bg-[#1f1f1f] border-[#374151] overflow-hidden flex flex-col">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-gray-400 uppercase bg-[#242424] border-b border-[#374151]">
                  <tr>
                    <th className="px-6 py-4">Data e Hora</th>
                    <th className="px-6 py-4">Lixeira (ID)</th>
                    <th className="px-6 py-4">Classificação</th>
                    <th className="px-6 py-4">Confiança (IA)</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Validador</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-8 text-center text-gray-400"
                      >
                        Carregando registros...
                      </td>
                    </tr>
                  )}
                  {error && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-8 text-center text-[#ef4444]"
                      >
                        Erro ao carregar o histórico.
                      </td>
                    </tr>
                  )}
                  {!isLoading && !error && eventsList?.length === 0 && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-8 text-center text-gray-400"
                      >
                        Nenhuma leitura encontrada para estes filtros.
                      </td>
                    </tr>
                  )}
                  {!isLoading &&
                    !error &&
                    eventsList?.map((event) => (
                      <tr
                        key={event.id}
                        onClick={() => {
                          if (event.review_status === "pending") {
                            router.push("/admin/review");
                          }
                        }}
                        className={`border-b border-[#374151] hover:bg-[#2a2a2a] transition-colors ${
                          event.review_status === "pending"
                            ? "cursor-pointer"
                            : ""
                        }`}
                      >
                        <td className="px-6 py-4 text-gray-300">
                          {formatDate(event.detected_at)}
                        </td>
                        <td className="px-6 py-4 text-gray-300 font-mono text-xs">
                          {event.bin_id}
                        </td>
                        <td className="px-6 py-4">
                          <span className="bg-[#16a34a]/20 text-[#16a34a] font-bold px-2.5 py-1 rounded-full text-xs uppercase">
                            {translateMaterial(event.item_class)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`font-semibold ${Number(event.confidence) > 0.85 ? "text-green-400" : "text-yellow-400"}`}
                          >
                            {formatConfidence(event.confidence)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {renderStatusBadge(
                            event.review_status,
                            event.discard_reason,
                          )}
                        </td>
                        <td className="px-6 py-4 text-gray-300 text-xs font-medium">
                          {event.reviewed_by_username ? (
                            event.reviewed_by_username
                          ) : event.review_status === "pending" ? (
                            <span className="text-gray-500 italic">
                              Pendente
                            </span>
                          ) : (
                            <span className="text-gray-500 italic">
                              Sistema
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {data?.pagination && (
              <div className="flex items-center justify-between p-4 bg-[#242424] border-t border-[#374151]">
                <span className="text-sm text-gray-400">
                  Mostrando página{" "}
                  <strong className="text-white">{data.pagination.page}</strong>{" "}
                  de{" "}
                  <strong className="text-white">
                    {data.pagination.total_pages || 1}
                  </strong>{" "}
                  (Total: {data.pagination.total_records} registros)
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={data.pagination.page === 1}
                    className="px-3 py-1.5 bg-[#1f1f1f] border border-[#374151] rounded-md text-sm font-medium text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#374151] transition-colors"
                  >
                    Anterior
                  </button>
                  <button
                    onClick={() =>
                      setPage((p) =>
                        Math.min(data.pagination.total_pages, p + 1),
                      )
                    }
                    disabled={
                      data.pagination.page >= data.pagination.total_pages
                    }
                    className="px-3 py-1.5 bg-[#1f1f1f] border border-[#374151] rounded-md text-sm font-medium text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#374151] transition-colors"
                  >
                    Próximo
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export async function getServerSideProps(context) {
  const sessionToken = context.req.cookies.session_id;
  if (!sessionToken)
    return { redirect: { destination: "/login", permanent: false } };

  try {
    const sessionObject = await session.findOneValidByToken(sessionToken);
    const userObject = await user.findOneById(sessionObject.user_id);

    if (!authorization.can(userObject, "read:trash_events")) {
      return { redirect: { destination: "/", permanent: false } };
    }

    const availableClasses = await trashEvent.getUniqueClasses();
    const availableReviewers = await trashEvent.getUniqueReviewers();

    return {
      props: {
        availableClasses,
        availableReviewers,
      },
    };
  } catch (error) {
    return { redirect: { destination: "/login", permanent: false } };
  }
}
