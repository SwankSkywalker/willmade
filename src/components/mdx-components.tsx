import Image from "next/image";
import * as runtime from "react/jsx-runtime"



const getMDXComponent = (code: string) => {
    const fn = new Function(code)
    return fn({ ...runtime }).default;
};

const components = {
    Image,
}

interface MdxProps {
    code: string
}

export function MDXContent({ code }: MdxProps) {
    const Component = getMDXComponent(code)
    // erver Component: renders once per build, so a fresh component identity
    // has no state to reset. `code` is trusted MDX from this repo (see
    // security-architecture.mdx §4 before ever accepting outside MDX).
    // eslint-disable-next-line react-hooks/static-components
    return <Component components={components} />;
}
