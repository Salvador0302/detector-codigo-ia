// com.sun.org.apache.xerces.internal.util
// lines 78-122, abridged
Node node = null;
switch (place.getNodeType()) {
case Node.CDATA_SECTION_NODE: {
    node = ...;
    break;
}
case Node.COMMENT_NODE:
...
default: {
    throw new IllegalArgumentException("...(" + node.getNodeName() + ")");
}
}
