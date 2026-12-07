// com.sun.org.apache.xalan.internal.xsltc.runtime.output.TransletOutputHandlerFactory
// lines 146-174 (slightly modified for brevity)
SerializationHandler result = null;
if (_method == null)
    result = new ToUnknownStream();
else if (_method.equalsIgnoreCase("xml"))
    result = new ToXMLStream();
else if (_method.equalsIgnoreCase("html"))
    result = new ToHTMLStream();
else if (_method.equalsIgnoreCase("text"))
    result = new ToTextStream();
result.setEncoding(_encoding);
