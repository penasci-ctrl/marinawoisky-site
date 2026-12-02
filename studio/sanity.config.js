import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes, SINGLETONS } from './schemaTypes'
import { structure } from './structure'
import { AutoFillAction } from './ai'
import { analyticsTool } from './analytics'

export default defineConfig({
  name: 'marinawoisky',
  title: 'Marina Woisky',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'wqz875em',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [structureTool({ structure }), visionTool()],
  // aba "Análises" (visitas, via Umami) logo depois de "Site"; Vision (técnico) fica por último
  tools: (prev) => [...prev.filter((t) => t.name !== 'vision'), analyticsTool(), ...prev.filter((t) => t.name === 'vision')],
  schema: {
    types: schemaTypes,
    // Sobre e Configurações existem uma vez só: não aparecem em "criar novo"
    templates: (templates) => templates.filter(({ schemaType }) => !SINGLETONS.includes(schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.includes(schemaType)
        ? [...actions.filter(({ action }) => ['publish', 'discardChanges', 'restore'].includes(action)), AutoFillAction]
        : [...actions, AutoFillAction],
  },
})
