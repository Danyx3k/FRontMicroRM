import type { CatalogoItem } from '../interfaces/catalogo.interface'
import { httpService } from './http.service'

export const catalogoService = {
  buscarSitiosAnatomicos(q?: string): Promise<CatalogoItem[]> {
    const params = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
    return httpService.get<CatalogoItem[]>(`/catalogos/sitios-anatomicos${params}`)
  },

  buscarTiposMuestra(q?: string): Promise<CatalogoItem[]> {
    const params = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''
    return httpService.get<CatalogoItem[]>(`/catalogos/tipos-muestra${params}`)
  },

  listarTiposDocumento(): Promise<CatalogoItem[]> {
    return httpService.get<CatalogoItem[]>('/catalogos/tipos-documento')
  },

  listarSexos(): Promise<CatalogoItem[]> {
    return httpService.get<CatalogoItem[]>('/catalogos/sexos')
  },

  listarEps(): Promise<CatalogoItem[]> {
    return httpService.get<CatalogoItem[]>('/catalogos/eps')
  }
}
