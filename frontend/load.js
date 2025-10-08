let NODES = []
async function loadNodes(viewport) {
  const url = "/nodes";
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Response status: ${response.status}`);
  }

  const nodes = await response.json();

  for (let node of nodes) {
    let item = tapspace.createItem(node.content)
    item.setAnchor(item.atMid())
    item.disable()
    item.setSize(25, 25)
    item.setContentInput("pointer")
    item.setScale(node.scale)
    viewport.addChild(item, viewport.at(node.x, node.y))
    item.mongoID = node.id
    NODES.push(item)
  }
}
