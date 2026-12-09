import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { routes } from "../src/routes.jsx";

const waterVideo = {
  id: 1,
  titulo: "Saneamento e água limpa",
  descricao: "Um vídeo sobre acesso à água potável.",
  tema: "agua",
  formato: "video",
  idade_min: 12,
  idade_max: 16,
  licenca: "CC BY 4.0",
  link: "https://example.org/material-original",
};
const secondVideo = { ...waterVideo, id: 2, titulo: "Uso responsável da água" };
const energyText = { ...waterVideo, id: 3, titulo: "Energia solar", tema: "energia", formato: "texto" };

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function mockApi(responses) {
  vi.stubGlobal("fetch", vi.fn(async (url) => {
    if (!Object.hasOwn(responses, url)) throw new Error(`Consulta inesperada: ${url}`);
    return responses[url];
  }));
}

function list(items, { total = items.length, page = 1, pageSize = 5 } = {}) {
  return {
    ok: true,
    json: async () => ({ itens: items, total, pagina: page, por_pagina: pageSize }),
  };
}

function renderCatalog(path = "/") {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(<RouterProvider router={router} />);
  return { router, ...view };
}

test("lista recursos, aplica e limpa filtros e restaura a seleção pela URL", async () => {
  const filteredQuery = "?q=saneamento&tema=agua&formato=video";
  mockApi({
    "/api/recursos?pagina=2": list([energyText], { total: 6, page: 2 }),
    [`/api/recursos${filteredQuery}`]: list([waterVideo]),
    "/api/recursos": list([waterVideo, secondVideo, energyText]),
  });
  const user = userEvent.setup();
  const view = renderCatalog("/?pagina=2");

  await screen.findByRole("link", { name: energyText.titulo });
  expect(screen.getByText("Exibindo 1 de 6 recursos (A-Z)")).toBeTruthy();
  await user.type(screen.getByRole("searchbox"), "saneamento");
  const topic = screen.getByRole("option", { name: "Selecione o tema" }).closest("select");
  const format = screen.getByRole("option", { name: "Selecione o formato" }).closest("select");
  await user.selectOptions(topic, "agua");
  await user.selectOptions(format, "video");
  await user.click(screen.getByRole("button", { name: "Aplicar filtros" }));

  await screen.findByRole("link", { name: waterVideo.titulo });
  expect(screen.getByText("Exibindo 1 de 1 recursos (A-Z)")).toBeTruthy();
  expect(screen.queryByRole("link", { name: energyText.titulo })).toBeNull();
  expect(view.router.state.location.search).toBe(filteredQuery);

  view.unmount();
  const { router } = renderCatalog(`/${filteredQuery}`);
  await screen.findByRole("link", { name: waterVideo.titulo });
  expect(screen.getByRole("searchbox").value).toBe("saneamento");
  expect(screen.getByRole("option", { name: "Água" }).selected).toBe(true);
  expect(screen.getByRole("option", { name: "Vídeo" }).selected).toBe(true);
  await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
  await screen.findByText("Exibindo 3 de 3 recursos (A-Z)");
  expect(router.state.location.search).toBe("");
});

test("pagina por seta e número, preserva filtros e solicita rolagem ao topo", async () => {
  const query = "?tema=agua&por_pagina=1";
  const firstPage = list([waterVideo], { total: 2, pageSize: 1 });
  mockApi({
    [`/api/recursos${query}`]: firstPage,
    [`/api/recursos${query}&pagina=2`]: list([secondVideo], { total: 2, page: 2, pageSize: 1 }),
    [`/api/recursos${query}&pagina=1`]: firstPage,
  });
  const scrollTo = window.scrollTo;
  const user = userEvent.setup();
  const { router } = renderCatalog(`/${query}`);

  const navigation = await screen.findByRole("navigation", { name: "Paginação de recursos" });
  expect(within(navigation).getByRole("button", { name: "Página anterior" }).disabled).toBe(true);
  await user.click(within(navigation).getByRole("link", { name: "Próxima página" }));
  await screen.findByRole("link", { name: secondVideo.titulo });
  expect(router.state.location.search).toBe(`${query}&pagina=2`);
  expect(screen.getByText("2", { selector: '[aria-current="page"]' })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Próxima página" }).disabled).toBe(true);
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));

  await user.click(screen.getByRole("link", { name: "Página 1", exact: true }));
  await screen.findByRole("link", { name: waterVideo.titulo });
  expect(router.state.location.search).toBe(`${query}&pagina=1`);
});

test("exibe o detalhe, volta pelo breadcrumb e trata recurso inexistente", async () => {
  const query = "?tema=agua&formato=video&por_pagina=1&pagina=2";
  mockApi({
    [`/api/recursos${query}`]: list([secondVideo], { total: 2, page: 2, pageSize: 1 }),
    "/api/recursos/2": { ok: true, json: async () => secondVideo },
    "/api/recursos/999": { ok: false, status: 404 },
  });
  const user = userEvent.setup();
  const { router } = renderCatalog(`/${query}`);

  await user.click(await screen.findByRole("link", { name: secondVideo.titulo }));
  await screen.findByRole("heading", { name: secondVideo.titulo });
  expect(router.state.location.pathname).toBe("/recursos/2");
  const detail = within(screen.getByRole("article"));
  for (const text of [secondVideo.descricao, "Água", "Vídeo", "12 a 16 anos", secondVideo.licenca]) {
    expect(detail.getByText(text, { exact: true })).toBeTruthy();
  }
  const source = detail.getByRole("link", { name: /Acessar o material original/ });
  expect(source.getAttribute("href")).toBe(secondVideo.link);
  expect(source.getAttribute("target")).toBe("_blank");

  const breadcrumb = screen.getByRole("navigation", { name: "Trilha de navegação" });
  await user.click(within(breadcrumb).getByRole("link", { name: "Catálogo" }));
  await screen.findByText("Página 2 de 2");
  expect(router.state.location).toMatchObject({ pathname: "/", search: query });

  cleanup();
  renderCatalog("/recursos/999");
  expect((await screen.findByRole("alert")).textContent).toBe("Recurso não encontrado.");
});
