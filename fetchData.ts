// race condition + cancel request

let controller: AbortController | null = null;

async function fetchData(id: string) {
  controller?.abort();

  const currentController = new AbortController();
  controller = currentController;

  try {
    const response = await fetch(`/api/${id}`, {signal: currentController.signal});

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return null; 
    }
    throw error;
  } finally {
    if (controller === currentController) {
      controller = null;
    }
  }
}
