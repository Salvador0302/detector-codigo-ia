// com.sun.corba.se.impl.dynamicany.DynAnyComplexImpl
String expectedMemberName = null;
try {
    expectedMemberName = expectedTypeCode.member_name(i);
} catch (BadKind badKind) {
} catch (Bounds bounds) {
}
if ( ! (expectedMemberName.equals(memberName) ... )) {
