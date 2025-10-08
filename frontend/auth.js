let SELECTED_ITEM
let OUTLINE = false;
function setupAuth(viewport) {
  let outline_toggle = document.getElementById("outline-toggle");
  outline_toggle.addEventListener("click", (event) => {
    var divs = document.getElementsByClassName("affine-item");
    if (OUTLINE) {
      for(var i = 0; i < divs.length; i++){
        divs[i].classList.remove("outline");
      }
    } else {
      for(var i = 0; i < divs.length; i++){
        divs[i].classList.add("outline");
      }
    }
    OUTLINE = !OUTLINE
  })

  const urlParams = new URLSearchParams(window.location.search);
  const authParam = urlParams.get('auth');
  if (authParam == null) {
    return
  }

  const authContainer = document.getElementById("auth-container");
  authContainer.style.display = "inline-block"

  const authInput = document.getElementById("auth");
  authInput.addEventListener("keypress", async (event) => {
    if(event.key === 'Enter') {
      const url = "/auth";
      const response = await fetch(url, {
        "headers": {"Token": authInput.value},
      });
      if (!response.ok) {
        return
      }

      document.getElementById("edit-mode").addEventListener("click", () => {
        enableEditMode(viewport)
      })
      document.getElementById("translate-mode").addEventListener("click", () => {
        enableTranslateMode(viewport)
      })
      document.getElementById("scale-mode").addEventListener("click", () => {
        enableScaleMode(viewport)
      })

      enableEditMode(viewport)
    }
  })
}

function enableTranslateMode(viewport) {
  console.log("translate")
  document.getElementById("translate-mode").classList.add("selected")
  document.getElementById("edit-mode").classList.remove("selected")
  document.getElementById("scale-mode").classList.remove("selected")
  viewport.tappable(false)
  viewport.off()
  // set hold handlers on all the items
  for (let item of NODES) {
    item.disable()
    item.off()
    item.draggable().focusable()
    item.setContentInput(false)
    item.on('pinchstart', () => {
      item.focus({preventScroll: true, focusVisible: true})
    })
    item.on("pinchend", (ev) => {
      updateItem(ev.component)
    })
  }
}

function enableScaleMode(viewport) {
  console.log("scale")
  document.getElementById("translate-mode").classList.remove("selected")
  document.getElementById("edit-mode").classList.remove("selected")
  document.getElementById("scale-mode").classList.add("selected")
  viewport.tappable(false)
  viewport.off()
  // set hold handlers on all the items
  for (let item of NODES) {
    item.disable()
    item.off()
    item.scalable({pivot: item.at(0,0)})
    item.setContentInput(false)
    item.on('pinchstart', () => {
      item.focus({preventScroll: true, focusVisible: true})
    })
    item.on("pinchend", (ev) => {
      updateItem(ev.component)
    })
  }
}

function enableEditMode(viewport) {
  document.getElementById("translate-mode").classList.remove("selected")
  document.getElementById("edit-mode").classList.add("selected")
  document.getElementById("scale-mode").classList.remove("selected")
  // set hold handlers on all the items
  for (let item of NODES) {
    item.disable()
    item.off()
    item.holdable().focusable()
    item.setContentInput(false)
    // select on hold
    item.on("hold", (ev) => {
      if (!SELECTED_ITEM) {
        item.setContentInput("pointer")
        selectItem(ev.component)
      }
    })
  }

  viewport.off()
  // set handler to de-select
  viewport.tappable()
  viewport.on("tap", async (ev) => {
    if (SELECTED_ITEM) {
      // deselect
      const authInput = document.getElementById("selected-node")
      let content = authInput.value
      SELECTED_ITEM.html(content)

      // send node
      await updateItem(SELECTED_ITEM)
      SELECTED_ITEM.setContentInput(false)
      SELECTED_ITEM.element.click()
      SELECTED_ITEM = null
    } else {
      // set handler to create new item
      let item = tapspace.createItem("<div>type here</div>")
      item.setAnchor(item.atMid())
      item.disable()
      item.setSize(25, 25)
      item.setContentInput("pointer")
      item.setScale(viewport.hyperspace.tran.a)
      let point = ev.mean.point
      viewport.addChild(item, viewport.at( point.x - viewport.hyperspace.tran.x, point.y - viewport.hyperspace.tran.y))
      NODES.push(item)

      selectItem(item)
    }
  })
}

async function updateItem(item) {
  let content = item.element.innerHTML

  let position = item.getPosition()
  let body = {
    "id": item.mongoID,
    "content": content,
    "x": position.point.x,
    "y": position.point.y,
    "z": position.point.z,
    "scale": item.tran.a,
  }

  const authInput = document.getElementById("auth");
  const response = await fetch("/nodes", {
    body: JSON.stringify(body),
    headers: {"Token": authInput.value},
    method: "POST",
  });
  if (!response.ok) {
    alert("UPDATE FAILED")
    return
  }
  let result = await response.json()
  if (result["UpsertedID"]) {
    item.mongoID = result["UpsertedID"]
  }
}

function selectItem(item) {
  SELECTED_ITEM = item
  const selectedNode = document.createElement("div");

  // add editable html
  let content = item.element.innerHTML
  let contentNode = document.createElement("input");
  contentNode.setAttribute("type", "text")
  contentNode.value = content
  contentNode.setAttribute("id", "selected-node")
  selectedNode.appendChild(contentNode)

  item.html(selectedNode)
}
