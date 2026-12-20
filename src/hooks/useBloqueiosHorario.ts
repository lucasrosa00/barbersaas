import { useCallback, useEffect, useMemo, useState } from 'react'
import { bloqueioHorarioService } from '@/services/bloqueios/bloqueioHorarioService'
import type {
  BloqueioHorario,
  BloqueioHorarioFormData,
  BloqueioHorarioFiltros,
} from '@/types/bloqueioHorario'
import { bloqueioFiltrosVazios } from '@/types/bloqueioHorario'
import { DEFAULT_PAGE_SIZE } from '@/types/pagination'

function sortByNewest(items: BloqueioHorario[]) {
  return [...items].sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : 0
    const bTime = b.createdAt ? Date.parse(b.createdAt) : 0
    if (bTime !== aTime) return bTime - aTime
    return b.id.localeCompare(a.id)
  })
}

export function useBloqueiosHorario(empresaId: string) {
  const [bloqueios, setBloqueios] = useState<BloqueioHorario[]>([])
  const [filtros, setFiltros] = useState<BloqueioHorarioFiltros>(bloqueioFiltrosVazios)
  const [page, setPage] = useState(1)
  const [pageSize] = useState(DEFAULT_PAGE_SIZE)
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    if (!empresaId) return
    setIsLoading(true)
    try {
      const data = await bloqueioHorarioService.list(filtros)
      setBloqueios(sortByNewest(data))
    } finally {
      setIsLoading(false)
    }
  }, [empresaId, filtros])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    setPage(1)
  }, [filtros])

  const total = bloqueios.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const bloqueiosPaginados = useMemo(() => {
    const start = (page - 1) * pageSize
    return bloqueios.slice(start, start + pageSize)
  }, [bloqueios, page, pageSize])

  const createBloqueio = useCallback(
    async (data: BloqueioHorarioFormData) => {
      await bloqueioHorarioService.create(data)
      setPage(1)
      await load()
    },
    [load],
  )

  const updateBloqueio = useCallback(
    async (id: string, data: BloqueioHorarioFormData) => {
      await bloqueioHorarioService.update(id, data)
      await load()
    },
    [load],
  )

  const deleteBloqueio = useCallback(
    async (id: string) => {
      await bloqueioHorarioService.delete(id)
      await load()
    },
    [load],
  )

  function updateFiltro<K extends keyof BloqueioHorarioFiltros>(
    key: K,
    value: BloqueioHorarioFiltros[K],
  ) {
    setFiltros((prev) => ({ ...prev, [key]: value }))
  }

  function limparFiltros() {
    setFiltros(bloqueioFiltrosVazios)
  }

  return {
    bloqueios: bloqueiosPaginados,
    total,
    page,
    pageSize,
    setPage,
    filtros,
    isLoading,
    createBloqueio,
    updateBloqueio,
    deleteBloqueio,
    updateFiltro,
    limparFiltros,
    reload: load,
  }
}

export function useBloqueiosPorData(empresaId: string, data: string) {
  const [bloqueios, setBloqueios] = useState<BloqueioHorario[]>([])

  const load = useCallback(async () => {
    if (!empresaId || !data) {
      setBloqueios([])
      return
    }
    const items = await bloqueioHorarioService.listByDate(data)
    setBloqueios(items)
  }, [empresaId, data])

  useEffect(() => {
    load()
  }, [load])

  return { bloqueios, reload: load }
}
