import {useEffect, useState} from 'react';
import {
  reactExtension,
  useApi,
  AdminAction,
  BlockStack,
  Button,
  Text,
} from '@shopify/ui-extensions-react/admin';

const TARGET = 'admin.product-details.action.render';

export default reactExtension(TARGET, () => <App />);

function App() {
  const {i18n, close, data} = useApi(TARGET);
  const [product, setProduct] = useState({ title: '', bodyHtml: '', vendor: '', handle: '', image: '' });
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(''); // ← 1. Nuevo estado

  useEffect(() => {
    (async function getProductInfo() {
      const getProductQuery = {
        query: `query Product($id: ID!) {
          product(id: $id) {
            title
            bodyHtml
            vendor
            handle
            images(first: 1) {
              nodes {
                url
              }
            }
          }
        }`,
        variables: {id: data.selected[0].id},
      };

      const res = await fetch("shopify:admin/api/graphql.json", {
        method: "POST",
        body: JSON.stringify(getProductQuery),
      });

      if (!res.ok) {
        console.error('Network error');
        setStatusMessage("❌ Error de red al obtener producto"); // ← mensaje visual
        return;
      }

      const result = await res.json();
      const p = result.data.product;
      setProduct({
        title: p.title,
        bodyHtml: p.bodyHtml,
        vendor: p.vendor,
        handle: p.handle,
        image: p.images?.nodes?.[0]?.url || ''
      });
    })();
  }, [data.selected]);

  async function handleGenerateVideo() {
    setLoading(true);
    setStatusMessage("⏳ Generando video..."); // ← mensaje visual de carga

    try {
      // const response = await fetch("/api/generate-video", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify(product),
      // });
      var backendServiceUrl = "https://video-generator-backend-3kr4.onrender.com"

      const response = await fetch(backendServiceUrl + "/api/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product),
      });
      

      if (response.ok) {
        setStatusMessage("✅ Video generado exitosamente");
        console.log("Video generation started!");
        // close(); // si quieres que se cierre automáticamente, descomenta esto
      } else {
        setStatusMessage("❌ Error al generar el video");
        console.error("Failed to trigger Make webhook");
      }
    } catch (error) {
      console.error("Error sending request:", error);
      setStatusMessage("⚠️ Error de conexión");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminAction
      primaryAction={
        <Button loading={loading} onPress={handleGenerateVideo}>
          Generar Video
        </Button>
      }
      secondaryAction={<Button onPress={close}>Cerrar</Button>}
    >
      <BlockStack>
        <Text fontWeight="bold">Generador de Video para: {product.title}</Text>
        <Text>Vendor: {product.vendor}</Text>
        {statusMessage && <Text>{statusMessage}</Text>} {/* ← 3. Muestra estado visual */}
      </BlockStack>
    </AdminAction>
  );
}
