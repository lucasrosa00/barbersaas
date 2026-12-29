import { useCallback, useEffect, useRef, useState } from 'react'
import { gestaoService } from '@/services/gestao/gestaoService'
import type { ContasResponse, SituacaoAssinatura } from '@/types/assinatura'
import { DEFAULT_PAGE_SIZE } from '@/types/pagination'

const ESPERA_BUSCA_MS = 300

export function useContas() {
  const [data, setData] = useState<ContasResponse | null>(null)
  const [erro, setErro] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [search, setSearchState] = useState('')
  const [termo, setTermo] = useState('')
  const [situacao, setSituacaoState] = useState<SituacaoAssinatura | null>(null)
  const ultimaBusca = useRef(0)

  useEffect(() => {
    const espera = window.setTimeout(() => setTermo(search.trim()), ESPERA_BUSCA_MS)
    return () => window.clearTimeout(espera)
  }, [search])

  const reload = useCallback(async () => {
    const busca = ++ultimaBusca.current
    try {
      const response = await gestaoService.list({
        page,
        pageSize: DEFAULT_PAGE_SIZE,
        search: termo,
        situacao,
      })
      if (busca !== ultimaBusca.current) return

      // A última conta da página pode ter saído do filtro depois de uma alteração.
      if (response.contas.items.length === 0 && page > 1) {
        setPage(page - 1)
        return
      }

      setData(response)
      setErro(null)
    } catch (error) {
      if (busca !== ultimaBusca.current) return
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar as contas')
    }
  }, [page, termo, situacao])

  useEffect(() => {
    reload()
  }, [reload])

  const setSearch = useCallback((value: string) => {
    setSearchState(value)
    setPage(1)
  }, [])

  const setSituacao = useCallback((value: SituacaoAssinatura | null) => {
    setSituacaoState(value)
    setPage(1)
  }, [])

  return { data, erro, page, setPage, search, setSearch, situacao, setSituacao, reload }
}
