// Exibe a interface do usuário do plugin definida no arquivo ui.html
// Isso cria uma janela modal para interação com o usuário
figma.showUI(__html__);

// Define um listener para processar mensagens enviadas pela interface (ui.html)
// O uso de 'async' permite operações assíncronas, como carregar fontes
figma.ui.onmessage = async (msg) => {
  // Verifica se a mensagem receida é do tipo 'count-elements'
  // Isso ajuda a organizar o código se você tiver diferentes tipos de comandos
  if (msg.type === 'count-elements') {
    
    // Verifica se o usuário selecionou exatamente UM elemento
    // figma.currentPage.selection retorna um array dos nós atualmente selecionados
    if (figma.currentPage.selection.length !== 1) {
      // Notifica o usuário e fecha o plugin se a seleção for inválida
      figma.notify("❌ Por favor, selecione exatamente um frame.");
      figma.closePlugin();
      return; // Interrompe a execução do resto da função
    }

    // Obtém o primeiro (e único) nó da seleção
    const selectedNode = figma.currentPage.selection[0];

    // VERIFICAÇÃO CRÍTICA DE TIPO: Assegura que o nó selecionado é um Frame
    // Em TypeScript, essa verificação "estreita" o tipo de 'selectedNode' para FrameNode
    // Isso é essencial para acessar com segurança propriedades específicas de frames
    if (selectedNode.type !== 'FRAME') {
      figma.notify("⚠️ O elemento selecionado não é um Frame.");
      figma.closePlugin();
      return;
    }

    // --- OPÇÃO 1: Contar TODOS os elementos dentro do frame (incluindo aninhados) ---
    // findAll() percorre recursivamente toda a árvore de nós a partir do frame
    // O callback retorna 'true' para coletar todos os nós sem filtro
    const allNodesInTree = selectedNode.findAll((node) => true);
    // Subtrai 1 para excluir o próprio frame da contagem final
    const totalNestedElements = allNodesInTree.length;

    // --- OPÇÃO 2: Contar apenas os FILHOS DIRETOS do frame ---
    // A propriedade 'children' existe graças à verificação de tipo acima (FrameNode)
    // Isso retorna apenas os nós que estão diretamente dentro do frame, sem os "netos"
    const directChildrenCount = selectedNode.children.length;

    // Envia uma mensagem de volta para a UI com os resultados
    // Isso permite atualizar a interface do usuário com os números calculados
    figma.ui.postMessage({
      type: 'results',
      nestedCount: totalNestedElements,
      directChildrenCount: directChildrenCount
    });

    // Exibe uma notificação toast rápida no canto do Figma
    figma.notify(`✅ Contagem: ${totalNestedElements} elementos (aninhados) / ${directChildrenCount} filhos diretos`);

    // Fecha o plugin. Use figma.closePlugin() se for o final da execução.
    figma.closePlugin();
  }
};