import schema from "./es-schema.js";
import ui from "./es-ui.js";
import core from "./es-core.js";
import tb from "./es-tb.js";
import notify from "./es-notify.js";

export default { ...schema, ...core, ...ui, ...tb, ...notify };
